import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Check,
  CreditCard,
  Loader2,
  Pause,
  Play,
  Square,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SignOutButton } from "@/components/sign-out-button";
import alexAvatar from "@/assets/Alex.png";
import personalInformationAudio from "@/assets/audios/Welcome - personal information.mp3";
import videoSubmissionAudio from "@/assets/audios/video submission.mp3";
import {
  getRegistration,
  saveRegistrationStep,
  submitRegistration,
  type ProfileData,
} from "@/lib/innovators.functions";

export const Route = createFileRoute("/application")({
  head: () => ({ meta: [{ title: "Your application — Innovators Foundry" }] }),
  component: ApplicationPage,
});

const stages = [
  "Personal information",
  "Video submission",
  "Innovation challenge",
  "Personality assessment",
  "Payment",
] as const;

const interests = [
  "Artificial intelligence",
  "Robotics and engineering",
  "Climate technology",
  "Health and biology",
  "Finance and business",
  "Art and design",
  "Social impact",
] as const;

const classes = [
  "JSS 1",
  "JSS 2",
  "JSS 3",
  "SS 1",
  "SS 2",
  "SS 3",
  "University / college",
  "Other",
] as const;

const guideNotes = [
  [
    "Some of your details have been filled in from account creation.",
    "Your progress is saved to your account at every step.",
  ],
  [
    "Your video is like an interview. It lets us profile you and decide if you're a good fit for this program.",
    "Paste a shareable link, then check that anyone with the link can open it.",
  ],
  ["Time to explore a problem worth solving and the idea you want to test."],
  ["This is a chance to reflect on how you think, learn, and work with others."],
  ["You’re nearly there. We’ll take you to payment for the final step."],
] as const;

const personalityQuestions = [
  {
    key: "q1",
    label: "When a task is unclear, I...",
    options: ["Wait for instructions", "Ask questions early", "Try, then adjust", "Plan everything first"],
  },
  {
    key: "q2",
    label: "Working with a team, I usually...",
    options: ["Follow the plan", "Lead the group", "Support others", "Build the solution"],
  },
  {
    key: "q3",
    label: "A project fails. I...",
    options: ["Move on quickly", "Review what went wrong", "Ask for feedback", "Try a new approach"],
  },
  {
    key: "q4",
    label: "I learn best by...",
    options: ["Reading", "Watching", "Doing", "Teaching others"],
  },
] as const;

const fieldClass = "h-12 rounded-lg border-border px-4 shadow-none";

function profileDraftKey(profile: ProfileData) {
  return JSON.stringify({
    educationLevel: profile.educationLevel,
    school: profile.school,
    interest: profile.interest,
    portfolioUrl: profile.portfolioUrl,
    videoUrl: profile.videoUrl,
    challengeAnswer: profile.challengeAnswer,
    personalityAnswers: profile.personalityAnswers,
  });
}

function ApplicationPage() {
  const navigate = useNavigate();
  const [activeStage, setActiveStage] = useState(0);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [savedProfile, setSavedProfile] = useState<ProfileData | null>(null);
  const [firstName, setFirstName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [guideAudioStatus, setGuideAudioStatus] = useState<"idle" | "playing" | "paused" | "blocked">("idle");
  const guideAudioRef = useRef<HTMLAudioElement>(null);
  const hasProfile = profile !== null;
  const stageAudio =
    activeStage === 0
      ? personalInformationAudio
      : activeStage === 1
        ? videoSubmissionAudio
        : null;

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const result = await getRegistration();
        if (cancelled) return;
        if (!result.authenticated) {
          await navigate({ to: "/sign-in", replace: true });
          return;
        }
        if (!result.emailConfirmed) {
          await navigate({ to: "/verify-email", replace: true });
          return;
        }
        if (result.submitted || result.paymentStatus === "paid") {
          await navigate({
            to: result.paymentStatus === "paid" ? "/dashboard" : "/payment",
            replace: true,
          });
          return;
        }
        setFirstName(result.innovator?.firstName ?? "");
        setProfile(result.profile);
        setSavedProfile(result.profile);
        setActiveStage(Math.min(result.profile.stepCompleted, stages.length - 1));
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "We could not load your details.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  useEffect(() => {
    const player = guideAudioRef.current;
    if (!player || isLoading || !hasProfile) return;

    player.pause();
    player.currentTime = 0;
    setGuideAudioStatus("idle");
    if (!stageAudio) return;

    let cancelled = false;
    void player.play().then(
      () => {
        if (!cancelled) setGuideAudioStatus("playing");
      },
      () => {
        if (!cancelled) setGuideAudioStatus("blocked");
      },
    );

    return () => {
      cancelled = true;
      player.pause();
      player.currentTime = 0;
    };
  }, [activeStage, hasProfile, isLoading, stageAudio]);

  function toggleGuideAudio() {
    const player = guideAudioRef.current;
    if (!player || !stageAudio) return;

    if (!player.paused) {
      player.pause();
      setGuideAudioStatus("paused");
      return;
    }

    void player.play().then(
      () => setGuideAudioStatus("playing"),
      () => setGuideAudioStatus("blocked"),
    );
  }

  function stopGuideAudio() {
    const player = guideAudioRef.current;
    if (!player) return;
    player.pause();
    player.currentTime = 0;
    setGuideAudioStatus("idle");
  }

  function updateProfile(patch: Partial<ProfileData>) {
    setProfile((current) => (current ? { ...current, ...patch } : current));
    setError("");
    setStatus("");
  }

  function updatePersonality(key: string, value: string) {
    setProfile((current) =>
      current
        ? { ...current, personalityAnswers: { ...current.personalityAnswers, [key]: value } }
        : current,
    );
  }

  function validateStage(stage: number): string {
    if (!profile) return "Your details are still loading.";
    if (stage === 0) {
      if (!profile.educationLevel) return "Select your class or year of study.";
      if (!profile.school.trim()) return "Enter your school or institution.";
      if (!profile.interest) return "Choose your area of interest.";
    }
    if (stage === 1 && !profile.videoUrl.trim()) {
      return "Paste a link to your introduction video.";
    }
    if (stage === 2 && profile.challengeAnswer.trim().length < 80) {
      return "Write at least 80 characters about the problem you want to solve.";
    }
    if (stage === 3) {
      const answered = personalityQuestions.every((question) => profile.personalityAnswers[question.key]);
      if (!answered) return "Answer every question to continue.";
    }
    return "";
  }

  async function goNext() {
    if (!profile) return;

    if (activeStage === stages.length - 1) {
      setIsSaving(true);
      setError("");
      try {
        const submitted = await submitRegistration();
        if (!submitted.ok) {
          setError(submitted.message);
          return;
        }
        await navigate({ to: "/payment" });
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : "We could not submit your profile.");
      } finally {
        setIsSaving(false);
      }
      return;
    }

    const validationError = validateStage(activeStage);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSaving(true);
    setError("");
    setStatus("");
    try {
      const result = await saveRegistrationStep({
        data: {
          step: activeStage + 1,
          profile: {
            educationLevel: profile.educationLevel,
            school: profile.school,
            interest: profile.interest,
            portfolioUrl: profile.portfolioUrl,
            videoUrl: profile.videoUrl,
            challengeAnswer: profile.challengeAnswer,
            personalityAnswers: profile.personalityAnswers,
          },
        },
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setStatus("Saved.");
      setSavedProfile(profile);
      setActiveStage((stage) => Math.min(stages.length - 1, stage + 1));
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "We could not save your progress.");
    } finally {
      setIsSaving(false);
    }
  }

  const progress = ((activeStage + 1) / stages.length) * 100;
  const hasUnsavedChanges =
    profile !== null &&
    savedProfile !== null &&
    profileDraftKey(profile) !== profileDraftKey(savedProfile);

  return (
    <section className="application-experience relative isolate min-h-[calc(100svh-92px)] overflow-hidden px-4 py-10 md:px-8 md:py-14">
      <div className="application-glow application-glow-one" aria-hidden="true" />
      <div className="application-glow application-glow-two" aria-hidden="true" />
      <div className="application-layout relative mx-auto max-w-[1440px]">
        {!isLoading && profile && (
          <div className="mb-4 flex justify-end">
            <SignOutButton hasUnsavedChanges={hasUnsavedChanges} />
          </div>
        )}
        <div className="application-intro mb-8 max-w-3xl md:mb-10">
          <p className="application-eyebrow">
            Your application <span aria-hidden="true">/</span> 0{activeStage + 1} of 0
            {stages.length}
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
            {firstName ? `Welcome, ${firstName}.` : "Your next chapter starts here."}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
            Bring your curiosity. We’ll take the application one step at a time, together.
          </p>
        </div>

        <audio
          ref={guideAudioRef}
          src={stageAudio ?? undefined}
          preload="auto"
          onEnded={() => setGuideAudioStatus("idle")}
          className="hidden"
        />

        <aside className="application-guide-card rounded-2xl border border-border p-5 md:p-6 lg:sticky lg:top-28">
          <div className="flex items-center gap-4 lg:flex-col lg:items-start">
            <div className="application-avatar">
              <img
                src={alexAvatar}
                alt="Alex, your application guide"
                width={112}
                height={112}
                className="size-20 shrink-0 rounded-full border-2 border-primary/70 bg-white object-cover md:size-24 lg:size-28"
              />
            </div>
            <div>
              <p className="application-eyebrow text-xs">Your application guide</p>
              <h2 className="mt-1 text-2xl font-bold">Alex</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Here to help you build what’s next.
              </p>
              {stageAudio && (
                <>
                  <div className="mt-3 flex items-center gap-1">
                    <Button type="button" onClick={toggleGuideAudio}>
                      {guideAudioStatus === "playing" ? <Pause /> : <Play />}
                      {guideAudioStatus === "playing"
                        ? "Pause"
                        : guideAudioStatus === "paused"
                          ? "Resume"
                          : "Play"}
                    </Button>
                    {(guideAudioStatus === "playing" || guideAudioStatus === "paused") && (
                      <Button type="button" onClick={stopGuideAudio}>
                        <Square />
                        Stop
                      </Button>
                    )}
                  </div>
                  {guideAudioStatus === "blocked" && (
                    <p role="status" className="mt-2 max-w-xs text-xs leading-5 text-muted-foreground">
                      Select Play to hear Alex’s guidance.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="mt-5 border-t border-border/70 pt-5">
            <p className="text-sm font-semibold text-primary">A note for step {activeStage + 1}</p>
            <div className="mt-2 grid gap-2">
              {guideNotes.at(activeStage)?.map((note) => (
                <p key={note} className="text-sm leading-6 text-muted-foreground">
                  {note}
                </p>
              ))}
            </div>
          </div>
        </aside>

        <div className="application-form min-w-0 rounded-2xl border border-border bg-card/95 p-4 shadow-2xl shadow-black/20 backdrop-blur md:p-8">
          <div className="mb-8">
            <div className="mb-3 flex items-center justify-between gap-4 text-sm">
              <span className="font-medium">
                Step {activeStage + 1} of {stages.length}
              </span>
              <span className="text-muted-foreground">{stages[activeStage]}</span>
            </div>
            <div
              role="progressbar"
              aria-label="Application progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <nav aria-label="Application stages" className="mb-9 overflow-x-auto">
            <ol className="flex min-w-[660px] items-start">
              {stages.map((stage, index) => {
                const isComplete = index < activeStage;
                const isCurrent = index === activeStage;
                return (
                  <li key={stage} className="flex flex-1 items-start">
                    <button
                      type="button"
                      onClick={() => index <= activeStage && setActiveStage(index)}
                      aria-current={isCurrent ? "step" : undefined}
                      className="group flex w-full flex-col items-center gap-2 text-center"
                      disabled={index > activeStage}
                    >
                      <span
                        className={`flex size-9 items-center justify-center rounded-full border text-sm font-semibold ${
                          isComplete || isCurrent
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground"
                        }`}
                      >
                        {isComplete ? <Check className="size-4" /> : index + 1}
                      </span>
                      <span
                        className={`text-xs leading-4 ${
                          isCurrent ? "font-semibold text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {stage}
                      </span>
                    </button>
                    {index < stages.length - 1 && (
                      <span className="mt-4 h-px flex-1 bg-border" aria-hidden="true" />
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          {isLoading && (
            <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-muted-foreground">
              <Loader2 className="size-5 animate-spin" />
              Loading your application...
            </div>
          )}

          {!isLoading && profile && (
            <>
              {activeStage === 0 && (
                <section aria-labelledby="personal-heading">
                  <div className="mb-6">
                    <h2 id="personal-heading" className="text-2xl font-bold">
                      Personal information
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      A little about you, your education, and what you love exploring.
                    </p>
                  </div>
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <Label htmlFor="applicant-class">Class / year of study</Label>
                      <select
                        id="applicant-class"
                        value={profile.educationLevel}
                        onChange={(event) => updateProfile({ educationLevel: event.currentTarget.value })}
                        className="h-12 w-full rounded-lg border border-border bg-background px-4 text-sm"
                      >
                        <option value="">Select your class</option>
                        {classes.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="applicant-school">School / institution</Label>
                      <Input
                        id="applicant-school"
                        value={profile.school}
                        onChange={(event) => updateProfile({ school: event.currentTarget.value })}
                        placeholder="Where do you study?"
                        className={fieldClass}
                      />
                    </div>
                    <div>
                      <Label htmlFor="applicant-interest">Area of interest</Label>
                      <select
                        id="applicant-interest"
                        value={profile.interest}
                        onChange={(event) => updateProfile({ interest: event.currentTarget.value })}
                        className="h-12 w-full rounded-lg border border-border bg-background px-4 text-sm"
                      >
                        <option value="">Choose an area</option>
                        {interests.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="applicant-portfolio">
                        Portfolio link{" "}
                        <span className="font-normal text-muted-foreground">(optional)</span>
                      </Label>
                      <Input
                        id="applicant-portfolio"
                        type="url"
                        value={profile.portfolioUrl}
                        onChange={(event) => updateProfile({ portfolioUrl: event.currentTarget.value })}
                        placeholder="https://"
                        className={fieldClass}
                      />
                    </div>
                  </div>
                </section>
              )}

              {activeStage === 1 && (
                <section aria-labelledby="video-heading">
                  <div className="mb-6">
                    <h2 id="video-heading" className="text-2xl font-bold">
                      Video submission
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Upload your video to YouTube, Google Drive or Loom, then paste the share link
                      here.
                    </p>
                  </div>
                  <Label htmlFor="video-link">Video link</Label>
                  <Input
                    id="video-link"
                    type="url"
                    value={profile.videoUrl}
                    onChange={(event) => updateProfile({ videoUrl: event.currentTarget.value })}
                    placeholder="https://drive.google.com/..."
                    className={fieldClass}
                  />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Make sure the link opens without a request for access. Two to three minutes is
                    enough.
                  </p>
                </section>
              )}

              {activeStage === 2 && (
                <section aria-labelledby="challenge-heading">
                  <div className="mb-6">
                    <h2 id="challenge-heading" className="text-2xl font-bold">
                      Innovation challenge
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Describe one real problem you have seen, and the idea you want to test.
                    </p>
                  </div>
                  <Label htmlFor="challenge-answer">Your answer</Label>
                  <Textarea
                    id="challenge-answer"
                    value={profile.challengeAnswer}
                    onChange={(event) => updateProfile({ challengeAnswer: event.currentTarget.value })}
                    rows={10}
                    maxLength={5000}
                    placeholder="The problem, who it affects, and how you would build the first version..."
                    className="rounded-lg border-border px-4 py-3 shadow-none"
                  />
                  <p className="mt-2 text-xs text-muted-foreground">
                    {profile.challengeAnswer.trim().length} characters (80 minimum)
                  </p>
                </section>
              )}

              {activeStage === 3 && (
                <section aria-labelledby="personality-heading">
                  <div className="mb-6">
                    <h2 id="personality-heading" className="text-2xl font-bold">
                      Personality assessment
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      There are no wrong answers. Choose the option that sounds most like you.
                    </p>
                  </div>
                  <div className="grid gap-5">
                    {personalityQuestions.map((question) => (
                      <div key={question.key}>
                        <Label htmlFor={`personality-${question.key}`}>{question.label}</Label>
                        <select
                          id={`personality-${question.key}`}
                          value={profile.personalityAnswers[question.key] ?? ""}
                          onChange={(event) => updatePersonality(question.key, event.currentTarget.value)}
                          className="h-12 w-full rounded-lg border border-border bg-background px-4 text-sm"
                        >
                          <option value="">Choose an answer</option>
                          {question.options.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {activeStage === 4 && (
                <section aria-labelledby="payment-heading">
                  <div className="mb-6">
                    <h2 id="payment-heading" className="text-2xl font-bold">
                      Payment
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Submit your profile, then confirm your place with a secure Paystack payment.
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-5">
                    <div className="flex items-center gap-3 text-sm font-semibold">
                      <CreditCard className="size-5 text-primary" />
                      Registration summary
                    </div>
                    <dl className="mt-4 grid gap-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Profile</dt>
                        <dd className="font-semibold">{profile.submitted ? "Submitted" : "Ready to submit"}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Payment</dt>
                        <dd className="font-semibold text-primary">Awaiting payment</dd>
                      </div>
                    </dl>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-muted-foreground">
                    When you press the button below, we save your profile, email you a confirmation,
                    and open the Paystack payment page.
                  </p>
                </section>
              )}

              {error && (
                <p role="alert" className="mt-6 text-sm leading-5 text-destructive">
                  {error}
                </p>
              )}
              {status && !error && (
                <p role="status" className="mt-6 text-sm leading-5 text-muted-foreground">
                  {status}
                </p>
              )}

              <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
                <Button
                  type="button"
                  onClick={() => {
                    setError("");
                    setActiveStage((stage) => Math.max(0, stage - 1));
                  }}
                  disabled={activeStage === 0}
                >
                  Back
                </Button>
                <Button type="button" onClick={goNext} disabled={isSaving}>
                  {isSaving && <Loader2 className="animate-spin" />}
                  {activeStage === stages.length - 1
                    ? "Continue to payment"
                    : activeStage === 0
                      ? "Save and continue"
                      : "Save and continue"}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
