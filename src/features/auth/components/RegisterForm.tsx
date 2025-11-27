import { useTranslation } from 'react-i18next';
import { Link } from '@tanstack/react-router';
import { useForm } from '@tanstack/react-form';
import { Mail, Lock, Eye, EyeOff, User } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { registerSchema } from '../types';

export function RegisterForm() {
  const { t } = useTranslation('auth');
  const { t: tValidation } = useTranslation('validation');
  const { register, registerMutation } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    onSubmit: async ({ value }) => {
      const { confirmPassword: _confirmPassword, ...data } = value;
      await register(data);
    },
    validators: {
      onChange: (value) => {
        const result = registerSchema.safeParse(value);
        return result.success ? undefined : result.error.issues;
      },
    },
  });

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl">{t('register.title')}</CardTitle>
        <CardDescription>{t('register.subtitle')}</CardDescription>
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
          {/* Name Fields */}
          <div className="grid gap-4 sm:grid-cols-2">
            <form.Field name="firstName">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={field.name} required>
                    {t('register.firstName')}
                  </Label>
                  <Input
                    id={field.name}
                    placeholder="John"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    error={field.state.meta.errors.length > 0}
                    leftIcon={<User className="h-4 w-4" />}
                    disabled={registerMutation.isPending}
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-destructive text-sm">
                      {tValidation(String(field.state.meta.errors[0] ?? ''))}
                    </p>
                  )}
                </div>
              )}
            </form.Field>

            <form.Field name="lastName">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={field.name} required>
                    {t('register.lastName')}
                  </Label>
                  <Input
                    id={field.name}
                    placeholder="Doe"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    error={field.state.meta.errors.length > 0}
                    disabled={registerMutation.isPending}
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-destructive text-sm">
                      {tValidation(String(field.state.meta.errors[0] ?? ''))}
                    </p>
                  )}
                </div>
              )}
            </form.Field>
          </div>

          {/* Email Field */}
          <form.Field name="email">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name} required>
                  {t('register.email')}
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
                  disabled={registerMutation.isPending}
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
                <Label htmlFor={field.name} required>
                  {t('register.password')}
                </Label>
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
                  disabled={registerMutation.isPending}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-destructive text-sm">
                    {tValidation(String(field.state.meta.errors[0] ?? ''))}
                  </p>
                )}
              </div>
            )}
          </form.Field>

          {/* Confirm Password Field */}
          <form.Field name="confirmPassword">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name} required>
                  {t('register.confirmPassword')}
                </Label>
                <Input
                  id={field.name}
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  error={field.state.meta.errors.length > 0}
                  leftIcon={<Lock className="h-4 w-4" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="hover:text-foreground"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  }
                  disabled={registerMutation.isPending}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-destructive text-sm">
                    {tValidation(String(field.state.meta.errors[0] ?? ''))}
                  </p>
                )}
              </div>
            )}
          </form.Field>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={registerMutation.isPending}
            isLoading={registerMutation.isPending}
          >
            {t('register.submit')}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex justify-center">
        <p className="text-muted-foreground text-sm">
          {t('register.hasAccount')}{' '}
          <Link to="/login" className="text-primary hover:underline">
            {t('register.signIn')}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
