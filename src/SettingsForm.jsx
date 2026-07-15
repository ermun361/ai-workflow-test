import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, BIO_MAX_LENGTH } from "./profileSchema";

const defaultValues = {
  name: "",
  email: "",
  bio: "",
  isPublic: false,
};

export default function SettingsForm() {
  const [saveState, setSaveState] = useState("idle");

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues,
    mode: "onBlur",
  });

  const bioValue = watch("bio") ?? "";
  const bioLength = bioValue.length;
  const bioRemaining = BIO_MAX_LENGTH - bioLength;
  const bioOverLimit = bioRemaining < 0;

  const onSubmit = async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    console.log("Saved profile:", data);
    setSaveState("saved");
    setTimeout(() => setSaveState("idle"), 2500);
  };

  return (
    <div className="mx-auto w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-900">Profile settings</h1>
        <p className="mt-1 text-sm text-slate-500">Update your details and visibility.</p>
      </div>

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">Name</label>
          <input
            id="name"
            type="text"
            aria-invalid={errors.name ? "true" : "false"}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={`block w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 ${
              errors.name ? "border-red-400 focus:ring-red-200" : "border-slate-300 focus:ring-indigo-200"
            }`}
            {...register("name")}
          />
          {errors.name && <p id="name-error" role="alert" className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">Email</label>
          <input
            id="email"
            type="email"
            aria-invalid={errors.email ? "true" : "false"}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={`block w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 ${
              errors.email ? "border-red-400 focus:ring-red-200" : "border-slate-300 focus:ring-indigo-200"
            }`}
            {...register("email")}
          />
          {errors.email && <p id="email-error" role="alert" className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <div className="mb-1 flex justify-between">
            <label htmlFor="bio" className="text-sm font-medium text-slate-700">Bio</label>
            <span data-testid="bio-counter" className={`text-xs ${bioOverLimit ? "text-red-600" : "text-slate-400"}`}>
              {bioLength}/{BIO_MAX_LENGTH}
            </span>
          </div>
          <textarea
            id="bio"
            rows={3}
            className={`block w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 ${
              errors.bio || bioOverLimit ? "border-red-400 focus:ring-red-200" : "border-slate-300 focus:ring-indigo-200"
            }`}
            {...register("bio")}
          />
          {errors.bio && <p id="bio-error" role="alert" className="mt-1 text-sm text-red-600">{errors.bio.message}</p>}
        </div>

        <div className="flex items-center justify-between rounded-lg border p-3">
          <span className="text-sm font-medium text-slate-700">Public profile</span>
          <Controller
            name="isPublic"
            control={control}
            render={({ field }) => (
              <button
                type="button"
                role="switch"
                aria-checked={field.value}
                onClick={() => field.onChange(!field.value)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  field.value ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${field.value ? "translate-x-6" : "translate-x-1"}`} />
              </button>
            )}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {isSubmitting ? "Saving…" : "Save changes"}
          </button>
          {saveState === "saved" && <span role="status" className="text-sm text-emerald-600">Saved.</span>}
        </div>
      </form>
    </div>
  );
}