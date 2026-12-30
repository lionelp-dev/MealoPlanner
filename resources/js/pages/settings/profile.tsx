import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import { Typography } from '@/app/components/Typography';
import DeleteUser from '@/app/components/delete-user';
import { DemoAccountSettings } from '@/app/components/demo-account-settings';
import InputError from '@/app/components/input-error';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import AppLayout from '@/app/layouts/app-layout';
import SettingsLayout from '@/app/layouts/settings/layout';
import { send } from '@/routes/verification';
import { type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

export default function Profile({
  mustVerifyEmail,
  status,
}: {
  mustVerifyEmail: boolean;
  status?: string;
}) {
  const { t } = useTranslation();
  const { auth } = usePage<SharedData>().props;
  return (
    <AppLayout>
      <Head title={t('settings.profile.pageTitle', 'Profile settings')} />

      <SettingsLayout>
        <div className="space-y-6">
          <header>
            <Typography
              as="h2"
              variant="body-lg"
              weight="semibold"
              tone="secondary"
            >
              {t('settings.profile.sectionTitle', 'Profile information')}
            </Typography>
            <Typography variant="body-sm" tone="muted">
              {t(
                'settings.profile.sectionDescription',
                'Update your name and email address',
              )}
            </Typography>
          </header>

          <Form
            {...ProfileController.update.form()}
            options={{
              preserveScroll: true,
            }}
            className="space-y-6"
          >
            {({ processing, recentlySuccessful, errors }) => (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="name">
                    {t('settings.profile.nameLabel', 'Name')}
                  </Label>

                  <Input
                    id="name"
                    className="mt-1 block w-full"
                    defaultValue={auth.user.name}
                    name="name"
                    required
                    autoComplete="name"
                    placeholder={t(
                      'settings.profile.namePlaceholder',
                      'Your name',
                    )}
                  />

                  <InputError className="mt-2" message={errors.name} />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="email">
                    {t('settings.profile.emailLabel', 'Email')}
                  </Label>

                  <Input
                    id="email"
                    type="email"
                    className="mt-1 block w-full"
                    defaultValue={auth.user.email}
                    name="email"
                    required
                    autoComplete="username"
                    placeholder={t(
                      'settings.profile.emailPlaceholder',
                      'your@email.com',
                    )}
                  />

                  <InputError className="mt-2" message={errors.email} />
                </div>

                {mustVerifyEmail && auth.user.email_verified_at === null && (
                  <div>
                    <Typography
                      variant="body-sm"
                      tone="muted"
                      className="-mt-4"
                    >
                      {t(
                        'auth.verifyEmail.description',
                        'A verification link has been sent to your email address',
                      )}{' '}
                      <Link
                        href={send()}
                        as="button"
                        className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                      >
                        {t(
                          'auth.verifyEmail.resendButton',
                          'Resend verification email',
                        )}
                      </Link>
                    </Typography>

                    {status === 'verification-link-sent' && (
                      <div className="mt-2 text-sm font-medium text-green-600">
                        {t(
                          'auth.verifyEmail.description',
                          'A verification link has been sent to your email address',
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-4">
                  <button
                    className="btn btn-secondary"
                    disabled={processing}
                    data-test="update-profile-button"
                  >
                    {t('settings.profile.saveButton', 'Save')}
                  </button>

                  <Transition
                    show={recentlySuccessful}
                    enter="transition ease-in-out"
                    enterFrom="opacity-0"
                    leave="transition ease-in-out"
                    leaveTo="opacity-0"
                  >
                    <Typography variant="body-sm" tone="muted">
                      {t('common.status.saved', 'Saved')}
                    </Typography>
                  </Transition>
                </div>
              </>
            )}
          </Form>
        </div>

        <DemoAccountSettings />

        <DeleteUser />
      </SettingsLayout>
    </AppLayout>
  );
}
