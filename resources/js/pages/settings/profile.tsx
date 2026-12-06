import { type BreadcrumbItem, type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';

import DeleteUser from '@/components/delete-user';
import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useInitials } from '@/hooks/use-initials';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Profile settings',
        href: '/settings/profile',
    },
];

export default function Profile({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    const { auth } = usePage<SharedData>().props;
    const getInitials = useInitials();

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        name: auth.user.name,
        email: auth.user.email,
    });

    const {
        data: avatarData,
        setData: setAvatarData,
        post: postAvatar,
        errors: avatarErrors,
        processing: avatarProcessing,
        recentlySuccessful: avatarRecentlySuccessful,
        reset: resetAvatar,
    } = useForm({ avatar: null as File | null });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        patch(route('profile.update'));
    };

    const submitAvatar: FormEventHandler = (e) => {
        e.preventDefault();

        postAvatar(route('profile.avatar'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => resetAvatar(),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profile settings" />

            <SettingsLayout>
                <div className="space-y-6">
                    <section className="space-y-4">
                        <HeadingSmall title="Profile photo" description="Add or update your account photo" />

                        <form onSubmit={submitAvatar} className="flex flex-col gap-4 sm:flex-row sm:items-center">
                            <Dialog>
                                <DialogTrigger asChild>
                                    <button
                                        type="button"
                                        className="group rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                                        aria-label="Preview profile photo"
                                        disabled={!auth.user.avatar}
                                    >
                                        <Avatar className="size-20 transition-transform group-hover:scale-105">
                                            <AvatarImage src={auth.user.avatar} alt={auth.user.name} />
                                            <AvatarFallback>{getInitials(auth.user.name)}</AvatarFallback>
                                        </Avatar>
                                    </button>
                                </DialogTrigger>
                                {auth.user.avatar && (
                                    <DialogContent className="w-[calc(100vw-2rem)] max-w-3xl">
                                        <DialogHeader>
                                            <DialogTitle>Profile photo</DialogTitle>
                                            <DialogDescription>{auth.user.name}</DialogDescription>
                                        </DialogHeader>
                                        <img
                                            src={auth.user.avatar}
                                            alt={`${auth.user.name}'s profile photo`}
                                            className="max-h-[70vh] w-full rounded-md object-contain"
                                        />
                                    </DialogContent>
                                )}
                            </Dialog>

                            <div className="grid flex-1 gap-2">
                                <Label htmlFor="avatar">Choose a photo</Label>
                                <Input
                                    id="avatar"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/avif"
                                    onChange={(event) => setAvatarData('avatar', event.target.files?.[0] ?? null)}
                                    disabled={avatarProcessing}
                                />
                                <p className="text-muted-foreground text-xs">
                                    JPG, PNG, WebP or AVIF, up to 2 MB. Your photo is cropped and saved as WebP.
                                </p>
                                <InputError message={avatarErrors.avatar} />
                                <div className="flex items-center gap-4">
                                    <Button type="submit" disabled={avatarProcessing || !avatarData.avatar}>
                                        {avatarProcessing ? 'Uploading...' : 'Save photo'}
                                    </Button>
                                    <Transition
                                        show={avatarRecentlySuccessful}
                                        enter="transition ease-in-out"
                                        enterFrom="opacity-0"
                                        leave="transition ease-in-out"
                                        leaveTo="opacity-0"
                                    >
                                        <p className="text-sm text-neutral-600">Photo saved</p>
                                    </Transition>
                                </div>
                            </div>
                        </form>
                    </section>

                    <HeadingSmall title="Profile information" description="Update your name and email address" />

                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>

                            <Input
                                id="name"
                                className="mt-1 block w-full"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                required
                                autoComplete="name"
                                placeholder="Full name"
                            />

                            <InputError className="mt-2" message={errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">Email address</Label>

                            <Input
                                id="email"
                                type="email"
                                className="mt-1 block w-full"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                required
                                autoComplete="username"
                                placeholder="Email address"
                            />

                            <InputError className="mt-2" message={errors.email} />
                        </div>

                        {mustVerifyEmail && auth.user.email_verified_at === null && (
                            <div>
                                <p className="mt-2 text-sm text-neutral-800">
                                    Your email address is unverified.
                                    <Link
                                        href={route('verification.send')}
                                        method="post"
                                        as="button"
                                        className="rounded-md text-sm text-neutral-600 underline hover:text-neutral-900 focus:ring-2 focus:ring-offset-2 focus:outline-hidden"
                                    >
                                        Click here to re-send the verification email.
                                    </Link>
                                </p>

                                {status === 'verification-link-sent' && (
                                    <div className="mt-2 text-sm font-medium text-green-600">
                                        A new verification link has been sent to your email address.
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex items-center gap-4">
                            <Button disabled={processing}>Save</Button>

                            <Transition
                                show={recentlySuccessful}
                                enter="transition ease-in-out"
                                enterFrom="opacity-0"
                                leave="transition ease-in-out"
                                leaveTo="opacity-0"
                            >
                                <p className="text-sm text-neutral-600">Saved</p>
                            </Transition>
                        </div>
                    </form>
                </div>

                <DeleteUser />
            </SettingsLayout>
        </AppLayout>
    );
}
