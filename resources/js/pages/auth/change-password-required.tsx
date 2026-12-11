import { Form, Head } from '@inertiajs/react';
import PasswordInput from '@/components/password-input';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export default function ChangePasswordRequired() {
    return (
        <>
            <Head title="Change temporary password" />
            <Form
                action="/password/change-required"
                method="patch"
                className="space-y-5"
                resetOnError={['password', 'password_confirmation']}
            >
                {({ errors, processing }) => (
                    <>
                        <p className="text-sm text-gray-600">
                            Create a new password before continuing.
                        </p>
                        <div className="grid gap-2">
                            <Label htmlFor="password">New password</Label>
                            <PasswordInput id="password" name="password" required autoComplete="new-password" />
                            <InputError message={errors.password} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="password_confirmation">Confirm password</Label>
                            <PasswordInput id="password_confirmation" name="password_confirmation" required autoComplete="new-password" />
                        </div>
                        <Button type="submit" className="w-full bg-sulop-green-500 text-white" disabled={processing}>
                            Save new password
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}
