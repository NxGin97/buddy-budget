    //Login
    import { useState } from 'react';
    import { useAuth } from '@/src/context/AuthContext';
    import { Button } from '@/src/components/ui/button';
    import { Input } from '@/src/components/ui/input';
    import { Label } from '@/src/components/ui/label';
    import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
    import { Fingerprint, Lock, Wallet } from 'lucide-react';
    import { toast } from 'sonner';

    export default function LoginPage() {
    const { login, signup, biometricEnabled, verifyBiometric} = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);
    const [showBiometric, setShowBiometric] = useState(biometricEnabled);

    const handleBiometricAuth = async () => {
        setLoading(true);
        try {
        const verified = await verifyBiometric();
        if (verified) {
            toast.success('Biometric authentication successful!');
            // In real app, this would auto-login with stored credentials
        }
        } catch (error) {
        toast.error('Biometric authentication failed');
        } finally {
        setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
        if (isLogin) {
            await login(email, password);
            toast.success('Welcome back!');
        } else {
            if (!username) {
            toast.error('Please enter a username');
            setLoading(false);
            return;
            }
            await signup(email, password, username);
            toast.success('Account created successfully!');
        }
        } catch (error: any) {
        toast.error(error.message || 'Authentication failed');
        } finally {
        setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-secondary/30 to-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-2 border-border shadow-lg">
            <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary flex items-center justify-center">
                <Wallet className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl">Budget Together</CardTitle>
            <CardDescription>
                {isLogin ? 'Welcome back! Sign in to continue' : 'Create an account to get started'}
            </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
            {showBiometric && isLogin && (
                <div className="space-y-3">
                <Button
                    type="button"
                    onClick={handleBiometricAuth}
                    disabled={loading}
                    className="w-full h-14 bg-primary hover:bg-primary/90"
                    size="lg"
                >
                    <Fingerprint className="h-5 w-5 mr-2" />
                    Use Biometric Authentication
                </Button>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                    </div>
                </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                    id="username"
                    placeholder="Choose a unique username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required={!isLogin}
                    className="h-12"
                    />
                    <p className="text-xs text-muted-foreground">
                    This will be used to connect with others
                    </p>
                </div>
                )}

                <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-12"
                />
                </div>

                <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-12"
                />
                </div>

                <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-primary hover:bg-primary/90"
                >
                <Lock className="h-4 w-4 mr-2" />
                {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
                </Button>
            </form>

            <div className="text-center">
                <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-primary hover:underline"
                >
                {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
                </button>
            </div>
            </CardContent>
    </Card>
    </div>
);
}