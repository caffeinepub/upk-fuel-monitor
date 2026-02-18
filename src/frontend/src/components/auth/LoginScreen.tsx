import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export default function LoginScreen() {
  const { login, loginStatus, loginError } = useInternetIdentity();

  const isLoggingIn = loginStatus === 'logging-in';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-muted/20 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto mb-2">
            <img 
              src="/assets/generated/upk-fuel-logo.dim_512x512.png" 
              alt="UPK Fuel Monitor" 
              className="h-24 w-24 mx-auto"
            />
          </div>
          <CardTitle className="text-3xl font-bold">UPK Fuel Monitor</CardTitle>
          <CardDescription className="text-base">
            Sistem Monitoring BBM UPK Papua dan Papua Barat
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loginError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {loginError.message || 'Login gagal. Silakan coba lagi.'}
              </AlertDescription>
            </Alert>
          )}
          <Button
            onClick={login}
            disabled={isLoggingIn}
            className="w-full h-12 text-base font-semibold"
            size="lg"
          >
            {isLoggingIn ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent"></div>
                Menghubungkan...
              </>
            ) : (
              'Masuk dengan Internet Identity'
            )}
          </Button>
          <p className="text-xs text-center text-muted-foreground mt-4">
            Gunakan Internet Identity untuk mengakses sistem monitoring
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
