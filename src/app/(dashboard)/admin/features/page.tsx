import FeaturesManager from "@/components/admin/features-manager";

export default function FeaturesPage() {
  return (
    <div className="space-y-6 pt-12 lg:pt-0">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-bold text-zinc-900 tracking-tight sm:text-3xl">
          Production Features
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage feature toggles and release switches in production
        </p>
      </div>
      <FeaturesManager />
    </div>
  );
}
