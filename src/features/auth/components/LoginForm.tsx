import { useTranslation } from 'react-i18next';
import { Link } from '@tanstack/react-router';
import { useForm } from '@tanstack/react-form';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { loginSchema } from '../types';

export function LoginForm() {
  const { t } = useTranslation('auth');
  const { t: tValidation } = useTranslation('validation');
  const { login, loginMutation } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    onSubmit: async ({ value }) => {
      await login(value);
    },
    validators: {
      onChange: (value) => {
        const result = loginSchema.safeParse(value);
        return result.success ? undefined : result.error.issues;
      },
    },
  });

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl">{t('login.title')}</CardTitle>
        <CardDescription>{t('login.subtitle')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="space-y-4"
        >
          {/* Email Field */}
          <form.Field name="email">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name} required>
                  {t('login.email')}
                </Label>
                <Input
                  id={field.name}
                  type="email"
                  placeholder="name@example.com"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  error={field.state.meta.errors.length > 0}
                  leftIcon={<Mail className="h-4 w-4" />}
                  disabled={loginMutation.isPending}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-destructive text-sm">
                    {tValidation(String(field.state.meta.errors[0] ?? ''))}
                  </p>
                )}
              </div>
            )}
          </form.Field>

          {/* Password Field */}
          <form.Field name="password">
            {(field) => (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor={field.name} required>
                    {t('login.password')}
                  </Label>
                  <Link
                    to="/login"
                    className="text-primary text-sm hover:underline"
                  >
                    {t('login.forgotPassword')}
                  </Link>
                </div>
                <Input
                  id={field.name}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  error={field.state.meta.errors.length > 0}
                  leftIcon={<Lock className="h-4 w-4" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  }
                  disabled={loginMutation.isPending}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-destructive text-sm">
                    {tValidation(String(field.state.meta.errors[0] ?? ''))}
                  </p>
                )}
              </div>
            )}
          </form.Field>

          {/* Remember Me */}
          <div className="flex items-center space-x-2">
            <Checkbox id="remember" />
            <Label htmlFor="remember" className="text-sm font-normal">
              {t('login.rememberMe')}
            </Label>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={loginMutation.isPending}
            isLoading={loginMutation.isPending}
          >
            {t('login.submit')}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex justify-center">
        <p className="text-muted-foreground text-sm">
          {t('login.noAccount')}{' '}
          <Link to="/register" className="text-primary hover:underline">
            {t('login.signUp')}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
