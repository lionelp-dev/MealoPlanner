import { Typography } from '@/app/components/Typography';
import InputError from '@/app/components/input-error';
import { Input } from '@/app/components/ui/input';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/app/components/ui/input-otp';
import { OTP_MAX_LENGTH } from '@/app/hooks/use-two-factor-auth';
import AuthLayout from '@/app/layouts/auth-layout';
import { store } from '@/routes/two-factor/login';
import { Form, Head } from '@inertiajs/react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function TwoFactorChallenge() {
  const { t } = useTranslation();
  const [showRecoveryInput, setShowRecoveryInput] = useState<boolean>(false);
  const [code, setCode] = useState<string>('');

  const authConfigContent = useMemo<{
    title: string;
    description: string;
    toggleText: string;
  }>(() => {
    if (showRecoveryInput) {
      return {
        title: t('auth.twoFactor.title', 'Two-Factor Authentication'),
        description: t(
          'auth.twoFactor.description',
          'Please confirm access to your account by entering the authentication code provided by your authenticator application',
        ),
        toggleText: t('auth.twoFactor.useRecoveryCode', 'Use a recovery code'),
      };
    }

    return {
      title: t('auth.twoFactor.title', 'Two-Factor Authentication'),
      description: t(
        'auth.twoFactor.description',
        'Please confirm access to your account by entering the authentication code provided by your authenticator application',
      ),
      toggleText: t('auth.twoFactor.useRecoveryCode', 'Use a recovery code'),
    };
  }, [showRecoveryInput, t]);

  const toggleRecoveryMode = (clearErrors: () => void): void => {
    setShowRecoveryInput(!showRecoveryInput);
    clearErrors();
    setCode('');
  };

  return (
    <AuthLayout
      title={authConfigContent.title}
      description={authConfigContent.description}
    >
      <Head
        title={t('auth.twoFactor.pageTitle', 'Two-Factor Authentication')}
      />

      <div className="space-y-6">
        <Form
          {...store.form()}
          className="space-y-4"
          resetOnError
          resetOnSuccess={!showRecoveryInput}
        >
          {({ errors, processing, clearErrors }) => (
            <>
              {showRecoveryInput ? (
                <>
                  <Input
                    name="recovery_code"
                    type="text"
                    placeholder={t(
                      'auth.twoFactor.codePlaceholder',
                      'Authentication code',
                    )}
                    autoFocus={showRecoveryInput}
                    required
                  />
                  <InputError message={errors.recovery_code} />
                </>
              ) : (
                <div className="flex flex-col items-center justify-center space-y-3 text-center">
                  <div className="flex w-full items-center justify-center">
                    <InputOTP
                      name="code"
                      maxLength={OTP_MAX_LENGTH}
                      value={code}
                      onChange={(value) => setCode(value)}
                      disabled={processing}
                      pattern={REGEXP_ONLY_DIGITS}
                    >
                      <InputOTPGroup>
                        {Array.from({ length: OTP_MAX_LENGTH }, (_, index) => (
                          <InputOTPSlot key={index} index={index} />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                  <InputError message={errors.code} />
                </div>
              )}

              <button
                type="submit"
                className="btn w-full btn-secondary"
                disabled={processing}
              >
                {t('auth.twoFactor.confirmButton', 'Confirm')}
              </button>

              <div className="text-center text-sm text-muted-foreground">
                <Typography as="span" variant="body-sm" tone="inherit">
                  {t('common.buttons.cancel', 'Cancel')}{' '}
                </Typography>
                <button
                  type="button"
                  className="cursor-pointer text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                  onClick={() => toggleRecoveryMode(clearErrors)}
                >
                  {authConfigContent.toggleText}
                </button>
              </div>
            </>
          )}
        </Form>
      </div>
    </AuthLayout>
  );
}
