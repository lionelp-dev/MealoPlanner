import { Typography } from '@/app/components/Typography';
import TwoFactorRecoveryCodes from '@/app/components/two-factor-recovery-codes';
import TwoFactorSetupModal from '@/app/components/two-factor-setup-modal';
import { Badge } from '@/app/components/ui/badge';
import { useTwoFactorAuth } from '@/app/hooks/use-two-factor-auth';
import AppLayout from '@/app/layouts/app-layout';
import SettingsLayout from '@/app/layouts/settings/layout';
import { disable, enable, show } from '@/routes/two-factor';
import { type BreadcrumbItem } from '@/types';
import { Form, Head } from '@inertiajs/react';
import { ShieldBan, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface TwoFactorProps {
  requiresConfirmation?: boolean;
  twoFactorEnabled?: boolean;
}

// Breadcrumbs will be translated in component

export default function TwoFactor({
  requiresConfirmation = false,
  twoFactorEnabled = false,
}: TwoFactorProps) {
  const { t } = useTranslation();
  const {
    qrCodeSvg,
    hasSetupData,
    manualSetupKey,
    clearSetupData,
    fetchSetupData,
    recoveryCodesList,
    fetchRecoveryCodes,
    errors,
  } = useTwoFactorAuth();
  const [showSetupModal, setShowSetupModal] = useState<boolean>(false);

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: t('settings.twoFactor.pageTitle', 'Two-Factor Authentication'),
      href: show.url(),
    },
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head
        title={t('settings.twoFactor.pageTitle', 'Two-Factor Authentication')}
      />
      <SettingsLayout>
        <div className="space-y-6">
          <header>
            <Typography
              as="h2"
              variant="body-lg"
              weight="semibold"
              tone="secondary"
            >
              {t(
                'settings.twoFactor.sectionTitle',
                'Two-Factor Authentication',
              )}
            </Typography>
            <Typography variant="body-sm" tone="muted">
              {t(
                'settings.twoFactor.sectionDescription',
                'Manage your two-factor authentication settings',
              )}
            </Typography>
          </header>
          {twoFactorEnabled ? (
            <div className="flex flex-col items-start justify-start space-y-4">
              <Badge variant="secondary" className="text-secondary-content">
                {t('settings.twoFactor.enabled', 'Enabled')}
              </Badge>
              <Typography variant="body-sm" tone="muted">
                {t(
                  'settings.twoFactor.enabledDescription',
                  'With two-factor authentication enabled, you will be prompted for a secure, random pin during login, which you can retrieve from the TOTP-supported application on your phone.',
                )}
              </Typography>

              <TwoFactorRecoveryCodes
                recoveryCodesList={recoveryCodesList}
                fetchRecoveryCodes={fetchRecoveryCodes}
                errors={errors}
              />

              <div className="relative inline">
                <Form {...disable.form()}>
                  {({ processing }) => (
                    <button
                      className="btn btn-error"
                      type="submit"
                      disabled={processing}
                    >
                      <ShieldBan />{' '}
                      {t('settings.twoFactor.disableButton', 'Disable 2FA')}
                    </button>
                  )}
                </Form>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start justify-start space-y-4">
              <Badge variant="destructive">
                {t('settings.twoFactor.disabled', 'Disabled')}
              </Badge>
              <Typography variant="body-sm" tone="muted">
                {t(
                  'settings.twoFactor.disabledDescription',
                  'When you enable two-factor authentication, you will be prompted for a secure pin during login. This pin can be retrieved from a TOTP-supported application on your phone.',
                )}
              </Typography>

              <div>
                {hasSetupData ? (
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowSetupModal(true)}
                  >
                    <ShieldCheck />
                    {t('settings.twoFactor.continueSetup', 'Continue Setup')}
                  </button>
                ) : (
                  <Form
                    {...enable.form()}
                    onSuccess={() => setShowSetupModal(true)}
                  >
                    {({ processing }) => (
                      <button
                        className="btn btn-secondary"
                        type="submit"
                        disabled={processing}
                      >
                        <ShieldCheck />
                        {t('settings.twoFactor.enableButton', 'Enable 2FA')}
                      </button>
                    )}
                  </Form>
                )}
              </div>
            </div>
          )}

          <TwoFactorSetupModal
            isOpen={showSetupModal}
            onClose={() => setShowSetupModal(false)}
            requiresConfirmation={requiresConfirmation}
            twoFactorEnabled={twoFactorEnabled}
            qrCodeSvg={qrCodeSvg}
            manualSetupKey={manualSetupKey}
            clearSetupData={clearSetupData}
            fetchSetupData={fetchSetupData}
            errors={errors}
          />
        </div>
      </SettingsLayout>
    </AppLayout>
  );
}
