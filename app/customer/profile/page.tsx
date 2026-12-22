import ProfileForm from "../../../components/ProfileForm";

export default function CustomerProfilePage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold text-deepgreen">My Profile</h1>
      <ProfileForm />
    </main>
  );
}
