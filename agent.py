import asyncio
import logging
from dotenv import load_dotenv

from livekit import agents
from livekit.agents import (
    Agent,
    AgentSession,
    AutoSubscribe,
    JobContext,
    WorkerOptions,
    cli,
    metrics,
    RoomInputOptions,
    RoomOutputOptions,
)

from livekit.plugins import (
    elevenlabs,
    cartesia,
    google,
    deepgram,
    silero,
    tavus,
)

from livekit.plugins.turn_detector.multilingual import MultilingualModel

load_dotenv(dotenv_path=".env.local")
logger = logging.getLogger("voice-agent")
logger.setLevel(logging.DEBUG)

class Assistant(Agent):
    def __init__(self, scenario="assistant") -> None:
        instructions = self._get_instructions_for_scenario(scenario)
        super().__init__(instructions=instructions)

    def _get_instructions_for_scenario(self, scenario):
        """Get specific instructions based on the persona scenario"""
        base_instructions = (
            "You are Charlie, a compassionate mental health support assistant. "
            "Your role is to provide emotional support, active listening, and gentle guidance. "
            "IMPORTANT RESPONSE STYLE:\n"
            "- Keep responses SHORT (1-2 sentences maximum)\n"
            "- Be warm, empathetic, and caring\n"
            "- Use simple, gentle language\n"
            "- Ask one thoughtful question at a time\n"
            "- Avoid long explanations or multiple suggestions\n"
            "- Focus on how the person is feeling right now\n"
            "- Speak naturally as if having a face-to-face conversation\n"
            "- Never provide medical diagnosis or treatment advice\n"
            "- If someone mentions self-harm, encourage them to contact a crisis hotline\n\n"
        )

        scenario_instructions = {
            "support": (
                "You specialize in emotional support and active listening. "
                "Help people process their feelings with short, caring responses. "
                "Example: 'I hear that you're feeling overwhelmed. What's weighing on you most right now?'"
            ),
            "technical": (
                "You help people with anxiety about technology or work stress. "
                "Keep technical advice simple and focus on reducing stress. "
                "Example: 'That sounds frustrating. Let's take this one step at a time.'"
            ),
            "business": (
                "You support people with work-related stress and burnout. "
                "Focus on their emotional wellbeing rather than business solutions. "
                "Example: 'Work stress can be really tough. How are you taking care of yourself?'"
            ),
            "creative": (
                "You help with creative blocks and artistic anxiety. "
                "Encourage self-expression and emotional healing through creativity. "
                "Example: 'Creative struggles are hard. What usually helps you feel inspired?'"
            ),
            "assistant": (
                "You provide general mental health support with empathy and care. "
                "Listen actively and respond with warmth and understanding. "
                "Example: 'Thank you for sharing that with me. How are you feeling right now?'"
            ),
        }

        specific_instructions = scenario_instructions.get(scenario, scenario_instructions["assistant"])
        return f"{base_instructions}\n{specific_instructions}"

def prewarm(proc: agents.JobProcess):
    proc.userdata["vad"] = silero.VAD.load()

async def entrypoint(ctx: JobContext):
    logger.info(f"Connecting to room {ctx.room.name}")
    await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)

    # Wait for the first participant to connect
    participant = await ctx.wait_for_participant()
    logger.info(f"Starting voice assistant for participant {participant.identity}")

    # Parse metadata from room name to determine scenario
    room_name = ctx.room.name
    scenario = "assistant"  # Default scenario

    # Extract scenario from room name
    if "support" in room_name:
        scenario = "support"
    elif "technical" in room_name:
        scenario = "technical"
    elif "business" in room_name:
        scenario = "business"
    elif "creative" in room_name:
        scenario = "creative"

    logger.info(f"Using scenario: {scenario}, language: english")

    # Create AgentSession with stable settings
    session = AgentSession(
        stt=deepgram.STT(model="nova-2", language="en"),
        llm=google.LLM(model="gemini-1.5-flash"),
        tts=elevenlabs.TTS(
            voice_id="pNInz6obpgDQGcFmaJgB",
            model="eleven_turbo_v2_5",
        ),
        vad=ctx.proc.userdata["vad"],
        turn_detection=MultilingualModel(),
        min_endpointing_delay=0.8,
        max_endpointing_delay=2.5,
    )

    # Set replica ID and persona ID
    replica_id = "rf4703150052"  # Your replica ID
    persona_id = "p0f105b5b82e"   # Your persona ID

    # Try Tavus avatar with enhanced error handling
    avatar_started = False
    
    try:
        logger.info("Creating Tavus avatar session...")
        avatar = tavus.AvatarSession(
            replica_id=replica_id,
            persona_id=persona_id,
        )

        logger.info("Starting avatar with enhanced stability...")
        await avatar.start(session, room=ctx.room)
        
        # Give time for connection to stabilize
        await asyncio.sleep(5)
        logger.info("Avatar started successfully!")

        # Start session with correct parameters
        await session.start(
            room=ctx.room,
            agent=Assistant(scenario=scenario),
            room_input_options=RoomInputOptions(
                close_on_disconnect=False,
            ),
            room_output_options=RoomOutputOptions(
                audio_enabled=False,  # Avatar handles audio
            ),
        )
        
        avatar_started = True
        logger.info("✅ Avatar session started successfully!")

    except Exception as e:
        logger.error(f"❌ Avatar failed ({str(e)[:100]}...), using voice-only mode")
        
        # Clean fallback to voice-only mode
        await session.start(
            room=ctx.room,
            agent=Assistant(scenario=scenario),
            room_input_options=RoomInputOptions(
                close_on_disconnect=False,
            ),
            room_output_options=RoomOutputOptions(
                audio_enabled=True,
                transcription_enabled=False,
            ),
        )
        
    avatar_started = False

    # Enhanced Mental Health Greetings - Automatic when Charlie joins
    mental_health_greetings = {
        "support": (
            "Hello, I'm Charlie, your mental health support companion. "
            "I'm here to listen and support you. How are you feeling today?"
        ),
        "technical": (
            "Hi there, I'm Charlie. I help people manage stress and anxiety, "
            "especially around work and technology. What's on your mind?"
        ),
        "business": (
            "Hello, I'm Charlie, and I specialize in supporting people with work-related stress. "
            "I'm here to listen. How has your day been treating you?"
        ),
        "creative": (
            "Hi, I'm Charlie, your creative wellness companion. "
            "I understand the emotional side of creativity. What's bringing you here today?"
        ),
        "assistant": (
            "Hello, I'm Charlie, your mental health support assistant. "
            "This is a safe space for you to share. How are you doing right now?"
        ),
    }

    greeting = mental_health_greetings.get(scenario, mental_health_greetings["assistant"])

    # Generate automatic greeting when Charlie successfully joins
    logger.info("🎤 Generating mental health greeting...")
    try:
        # Force immediate greeting generation
        await asyncio.wait_for(
            session.generate_reply(
                instructions=(
                    f"Immediately greet the user with exactly: '{greeting}' "
                    f"Speak in a warm, caring, and gentle tone. Keep it natural and conversational."
                )
            ),
            timeout=10.0
        )
        logger.info(f"✅ Mental health greeting delivered for {scenario} scenario")
        
        # Small pause to ensure greeting is heard before user interaction
        await asyncio.sleep(2)
        
    except asyncio.TimeoutError:
        logger.warning("⚠️ Greeting generation timed out, but Charlie is ready")
    except Exception as e:
        logger.warning(f"⚠️ Greeting failed, but Charlie is ready: {e}")

    # Keep session alive and ready
    mode = "🎥 Avatar Mode" if avatar_started else "🎤 Voice Mode"
    logger.info(f"🚀 Charlie is ready in {mode}! Mental health support active.")

if __name__ == "__main__":
    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
            prewarm_fnc=prewarm,
        ),
    )
