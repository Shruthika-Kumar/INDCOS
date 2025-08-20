import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { apiService } from '@/lib/api';

export default function LoginPage() {
  const { toast } = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!username || !password) {
      toast({ title: 'Error', description: 'Enter username and password', variant: 'destructive' });
      return;
    }
    
    // Only accept admin/admin123 credentials
    if (username === 'admin' && password === 'admin123') {
      setLoading(true);
      try {
        const { token } = await apiService.login(username, password);
        localStorage.setItem('token', token);
        window.location.href = '/';
      } catch (e) {
        toast({ title: 'Login failed', description: 'Server error. Please try again.', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    } else {
      toast({ title: 'Login failed', description: 'Invalid credentials', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>INDCOSERVE Login</CardTitle>
          <CardDescription>Enter your credentials to access the system</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input id="username" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input 
              id="password" 
              name="password"
              placeholder="Password" 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              autoComplete="new-password" 
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
              aria-autocomplete="none"
              data-form-type="password"
            />
          </div>
          <Button className="w-full" onClick={onSubmit} disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</Button>
        </CardContent>
      </Card>
    </div>
  );
}

