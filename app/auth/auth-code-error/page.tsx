'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertTriangle, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function AuthCodeError() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-destructive" />
          </div>
          <CardTitle className="text-2xl font-bold">Verification Failed</CardTitle>
          <CardDescription>
            There was an issue verifying your email address
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              The verification link may have expired or been used already. Please try signing up again or contact support if the problem persists.
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <h4 className="font-medium">What you can do:</h4>
            <ul className="text-sm text-muted-foreground space-y-1 ml-4">
              <li>• Check if the verification link has expired</li>
              <li>• Try signing up again with a different email</li>
              <li>• Contact support if you continue having issues</li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <Link href="/auth/signup">
              <Button className="w-full">
                Try Signing Up Again
              </Button>
            </Link>
            
            <Link href="/auth/login">
              <Button variant="outline" className="w-full">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Login
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}