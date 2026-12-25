"use client";

import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/lib/firebase";
import { useState, useRef, useEffect } from "react";
import { useTranslations } from "next-intl";
import AnimatedTitle from "@/app/components/CommonCom/AnimatedTitle";
import {
    Upload,
    FileText,
    Image as ImageIcon,
    CheckCircle,
    Loader2,
    AlertCircle,
    BookOpen
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { featuredImageClientError, keptImageError, submissionFailureMessage } from "@/lib/articleSubmissionFormat";
import { todayInNewYork } from "@/lib/publishedDate";
import { LEAD_FORM, trackGenerateLead } from "@/lib/analytics";

export interface AuthorOption {
    name: string;
    image?: string;
}

const SUBMISSION_STEPS = [
    "Uploading featured image...",
    "Generating summary & translating into Arabic, Spanish, French, and Portuguese...",
    "Saving formatted draft in Sanity...",
    "Sending review email...",
];

export default function SubmitArticlePage({ authors = [{ name: "ALEF Team", image: "/home/logo.webp" }] }: { authors?: AuthorOption[] }) {
    const t = useTranslations('SubmitArticlePage');
    const [user, loading] = useAuthState(auth);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Form state
    const [formData, setFormData] = useState({
        title: "",
        excerpt: "",
        content: "",
        publishedAt: todayInNewYork(),
        showAuthorName: true
    });
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    
    // Author & Email state (mandatory in-form fields, defaulting to ALEF Team)
    const [guestName, setGuestName] = useState("ALEF Team");
    const [guestEmail, setGuestEmail] = useState("");
    const [emailTouched, setEmailTouched] = useState(false);
    const [showAuthorDropdown, setShowAuthorDropdown] = useState(false);
    const [submittingStep, setSubmittingStep] = useState(0);

    useEffect(() => {
        if (!emailTouched && !guestEmail && user?.email) {
            setGuestEmail(user.email);
        }
    }, [user?.email, emailTouched, guestEmail]);

    useEffect(() => {
        if (!isSubmitting) {
            setSubmittingStep(0);
            return;
        }
        const interval = setInterval(() => {
            setSubmittingStep((prev) => (prev + 1 < SUBMISSION_STEPS.length ? prev + 1 : prev));
        }, 3200);
        return () => clearInterval(interval);
    }, [isSubmitting]);

    const filteredAuthors = authors.filter((a) =>
        a.name.toLowerCase().includes(guestName.trim().toLowerCase())
    );
    const selectedAuthorObj = authors.find(
        (a) => a.name.toLowerCase() === guestName.trim().toLowerCase()
    );

    // Handle input changes
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const target = e.target;
        const name = target.name;
        const value = target.type === 'checkbox' ? (target as HTMLInputElement).checked : target.value;

        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: "" }));
        }
    };

    // Handle image selection
    const rejectImage = (message: string) => {
        setSelectedImage(null);
        setImagePreview("");
        if (fileInputRef.current) fileInputRef.current.value = "";
        setErrors(prev => ({ ...prev, image: message }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const problem = featuredImageClientError(file);
        if (problem) {
            rejectImage(problem);
            return;
        }
        setSelectedImage(file);
        setImagePreview(URL.createObjectURL(file));
        setErrors(prev => ({ ...prev, image: "" }));
    };

    // Validate form
    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.title.trim()) {
            newErrors.title = t('validation.titleRequired');
        } else if (formData.title.length < 10) {
            newErrors.title = t('validation.titleTooShort');
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(formData.publishedAt)) {
            newErrors.publishedAt = "Choose a publish date.";
        }

        if (formData.excerpt.length > 2000) {
            newErrors.excerpt = "The excerpt is too long.";
        }

        if (!formData.content.trim()) {
            newErrors.content = t('validation.contentRequired');
        } else if (formData.content.length < 500) {
            newErrors.content = t('validation.contentTooShort');
        }

        const imageError = keptImageError(errors.image, selectedImage);
        if (imageError) newErrors.image = imageError;

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle initial form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSubmitting) return;

        const nextErrors: Record<string, string> = {};
        if (!guestName.trim()) {
            nextErrors.author = "Author name is required";
        }
        const emailToUse = guestEmail.trim() || user?.email || "";
        if (!emailToUse) {
            nextErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailToUse)) {
            nextErrors.email = "Please enter a valid email address";
        }

        const formValid = validateForm();
        if (Object.keys(nextErrors).length > 0) {
            setErrors((prev) => ({ ...prev, ...nextErrors }));
            return;
        }
        if (!formValid) {
            return;
        }

        executeSubmit(guestName.trim(), emailToUse);
    };

    const executeSubmit = async (submitterName: string, submitterEmail: string) => {
        const imageError = keptImageError(errors.image, selectedImage);
        if (imageError) {
            setErrors(prev => ({ ...prev, image: imageError }));
            return;
        }

        setIsSubmitting(true);
        setErrors({});

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('title', formData.title);
            formDataToSend.append('excerpt', formData.excerpt);
            formDataToSend.append('content', formData.content);
            formDataToSend.append('publishedAt', formData.publishedAt);
            formDataToSend.append('showAuthorName', String(formData.showAuthorName));
            formDataToSend.append('name', submitterName);
            formDataToSend.append('email', submitterEmail);
            if (selectedImage && !featuredImageClientError(selectedImage)) {
                formDataToSend.append('image', selectedImage);
            }

            const response = await fetch('/api/submit-article', {
                method: 'POST',
                body: formDataToSend,
            });

            const raw = await response.text();
            if (!response.ok) {
                throw new Error(submissionFailureMessage(response.status, raw));
            }

            trackGenerateLead(LEAD_FORM.submitArticle);
            setIsSubmitted(true);
        } catch (error) {
            console.error('Submission error:', error);
            setErrors({ submit: error instanceof Error ? error.message : 'Something went wrong. Please try again.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="w-12 h-12 text-red animate-spin" />
            </div>
        );
    }

    // Removed login requirement block

    // Success state
    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center px-4">
                <div className="max-w-2xl w-full text-center space-y-6 animate-in fade-in zoom-in-95 duration-500">
                    <div className="w-24 h-24 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto border border-emerald-500/30">
                        <CheckCircle className="w-12 h-12 text-emerald-500" />
                    </div>
                    <h2 className="font-bebas text-5xl text-foreground">{t('success.title')}</h2>
                    <p className="font-oswald text-lg text-foreground/70 max-w-md mx-auto leading-relaxed">
                        {t('success.message')}
                    </p>
                    <Link href="/blogs-and-articles">
                        <button className="px-8 py-4 bg-blue hover:bg-blue/90 text-white font-oswald font-bold tracking-widest uppercase rounded-xl transition-all duration-300 shadow-lg shadow-blue/30">
                            {t('success.backButton')}
                        </button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue/10 rounded-full blur-[150px]" />
                <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue/10 rounded-full blur-[120px]" />
            </div>

            <main className="relative z-10 pt-32 pb-20 px-4 md:px-8">
                <div className="max-w-4xl mx-auto">


                    {/* Header */}
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 bg-blue/10 border border-blue/20 px-4 py-2 rounded-full mb-6">
                            <FileText className="w-4 h-4 text-blue" />
                            <span className="font-oswald text-xs text-foreground/60 uppercase tracking-widest">
                                {t('subtitle')}
                            </span>
                        </div>
                        <AnimatedTitle
                            text={t('title')}
                            className="text-5xl md:text-7xl font-bebas text-foreground mb-4"
                        />
                        <p className="font-oswald text-lg text-foreground/70 max-w-2xl mx-auto">
                            {t('description')}
                        </p>
                    </div>

                    {/* Main Form - Centered */}
                    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl mx-auto">
                        {errors.submit && (
                            <div className="bg-red/10 border border-red/30 rounded-xl p-4 flex items-center gap-3 text-red font-oswald text-sm animate-shake">
                                <AlertCircle className="w-5 h-5 shrink-0" />
                                {errors.submit}
                            </div>
                        )}
                        {/* Title */}
                        <div className="bg-foreground/5 backdrop-blur-sm border border-foreground/10 rounded-2xl p-6 hover:border-blue/30 transition-colors">
                            <label className="block font-oswald text-sm text-foreground/80 uppercase tracking-wider mb-3">
                                {t('form.titleLabel')} <span className="text-red">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                maxLength={200}
                                onChange={handleChange}
                                placeholder={t('form.titlePlaceholder')}
                                className={`w-full bg-blue/10 border ${errors.title ? 'border-red' : 'border-foreground/20'} rounded-xl px-4 py-3 font-oswald text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-blue transition-colors`}
                            />
                            {errors.title && (
                                <p className="mt-2 text-sm text-red font-oswald flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        {/* Publish date */}
                        <div className="bg-foreground/5 backdrop-blur-sm border border-foreground/10 rounded-2xl p-6 hover:border-blue/30 transition-colors">
                            <label className="block font-oswald text-sm text-foreground/80 uppercase tracking-wider mb-3">
                                Publish date
                            </label>
                            <input
                                type="date"
                                name="publishedAt"
                                value={formData.publishedAt}
                                onChange={handleChange}
                                className={`w-full bg-blue/10 border ${errors.publishedAt ? 'border-red' : 'border-foreground/20'} rounded-xl px-4 py-3 font-oswald text-foreground focus:outline-none focus:border-blue transition-colors`}
                            />
                            {errors.publishedAt ? (
                                <p className="mt-2 text-sm text-red font-oswald flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors.publishedAt}
                                </p>
                            ) : (
                                <p className="mt-2 text-xs text-foreground/40 font-oswald">
                                    Shown on the article. Defaults to today in New York.
                                </p>
                            )}
                        </div>

                        {/* Excerpt */}
                        <div className="bg-foreground/5 backdrop-blur-sm border border-foreground/10 rounded-2xl p-6 hover:border-blue/30 transition-colors">
                            <label className="block font-oswald text-sm text-foreground/80 uppercase tracking-wider mb-3">
                                {t('form.excerptLabel')}
                            </label>
                            <textarea
                                name="excerpt"
                                value={formData.excerpt}
                                maxLength={2000}
                                onChange={handleChange}
                                placeholder={t('form.excerptPlaceholder')}
                                rows={3}
                                className={`w-full bg-blue/10 border ${errors.excerpt ? 'border-red' : 'border-foreground/20'} rounded-xl px-4 py-3 font-oswald text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-blue transition-colors resize-none`}
                            />
                            <div className="flex items-center justify-between mt-2">
                                {errors.excerpt ? (
                                    <p className="text-sm text-red font-oswald flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4" />
                                        {errors.excerpt}
                                    </p>
                                ) : (
                                    <p className="text-xs text-foreground/40 font-oswald">
                                        Optional. A short summary is prepared when this is left blank. {formData.excerpt.length} / 2000
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Content */}
                        <div className="bg-foreground/5 backdrop-blur-sm border border-foreground/10 rounded-2xl p-6 hover:border-blue/30 transition-colors">
                            <label className="block font-oswald text-sm text-foreground/80 uppercase tracking-wider mb-3">
                                {t('form.contentLabel')} <span className="text-red">*</span>
                            </label>
                            <textarea
                                name="content"
                                value={formData.content}
                                maxLength={100000}
                                onChange={handleChange}
                                placeholder={t('form.contentPlaceholder')}
                                rows={12}
                                className={`w-full bg-blue/10 border ${errors.content ? 'border-red' : 'border-foreground/20'} rounded-xl px-4 py-3 font-oswald text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-blue transition-colors resize-none`}
                            />
                            <div className="flex items-center justify-between mt-2">
                                {errors.content ? (
                                    <p className="text-sm text-red font-oswald flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4" />
                                        {errors.content}
                                    </p>
                                ) : (
                                    <p className="text-xs text-foreground/40 font-oswald">
                                        {formData.content.length} characters
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Image Upload */}
                        <div className="bg-foreground/5 backdrop-blur-sm border border-foreground/10 rounded-2xl p-6 hover:border-blue/30 transition-colors">
                            <label className="block font-oswald text-sm text-foreground/80 uppercase tracking-wider mb-3">
                                {t('form.imageLabel')}
                            </label>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                onChange={handleImageChange}
                                className="hidden"
                            />
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className={`border-2 border-dashed ${errors.image ? 'border-red' : 'border-foreground/20'} rounded-xl p-8 text-center cursor-pointer hover:border-blue transition-colors group`}
                            >
                                {imagePreview ? (
                                    <div className="space-y-4">
                                        {/* Local preview of a file the browser has not uploaded yet. */}
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={imagePreview}
                                            alt="Preview"
                                            className="max-h-48 mx-auto rounded-lg"
                                        />
                                        <p className="font-oswald text-sm text-foreground/60">
                                            {t('form.changeImage')}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        <ImageIcon className="w-12 h-12 text-foreground/40 mx-auto group-hover:text-blue transition-colors" />
                                        <p className="font-oswald text-foreground/60">{t('form.imageButton')}</p>
                                        <p className="text-xs text-foreground/40 font-oswald">{t('form.imageHelp')}</p>
                                    </div>
                                )}
                            </div>
                            {errors.image && (
                                <p className="mt-2 text-sm text-red font-oswald flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors.image}
                                </p>
                            )}
                        </div>

                        {/* Author Attribution Toggle */}
                        <div className="bg-foreground/5 backdrop-blur-sm border border-foreground/10 rounded-2xl p-6 hover:border-blue/30 transition-colors flex items-center justify-between gap-4">
                            <div className="flex-1">
                                <label className="block font-oswald text-sm text-foreground/80 uppercase tracking-wider mb-1">
                                    {t('form.showAuthorLabel')}
                                </label>
                                <p className="text-xs text-foreground/40 font-oswald leading-relaxed">
                                    {t('form.showAuthorHelp')}
                                </p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                <input
                                    type="checkbox"
                                    name="showAuthorName"
                                    checked={formData.showAuthorName}
                                    onChange={handleChange}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-foreground/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue"></div>
                            </label>
                        </div>

                        {/* Author & Email (Mandatory) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-20">
                            <div className="bg-foreground/5 backdrop-blur-sm border border-foreground/10 rounded-2xl p-6 relative">
                                <label htmlFor="authorInput" className="block font-oswald text-sm tracking-widest uppercase text-foreground/80 mb-3">
                                    Author <span className="text-red">*</span>
                                </label>
                                <div className="relative flex items-center">
                                    {selectedAuthorObj?.image && (
                                        <img
                                            src={selectedAuthorObj.image}
                                            alt={selectedAuthorObj.name}
                                            className="w-7 h-7 rounded-full object-cover bg-white border border-foreground/20 absolute left-3 pointer-events-none"
                                        />
                                    )}
                                    <input
                                        type="text"
                                        id="authorInput"
                                        autoComplete="off"
                                        value={guestName}
                                        onFocus={() => setShowAuthorDropdown(true)}
                                        onBlur={() => setTimeout(() => setShowAuthorDropdown(false), 180)}
                                        onChange={(e) => {
                                            setGuestName(e.target.value);
                                            setShowAuthorDropdown(true);
                                            if (errors.author) setErrors(prev => ({ ...prev, author: "" }));
                                        }}
                                        placeholder="ALEF Team"
                                        className={`w-full py-3 pr-4 bg-foreground/5 border border-foreground/20 rounded-xl font-oswald text-base text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-red transition-colors ${selectedAuthorObj?.image ? "pl-12" : "pl-4"}`}
                                    />
                                </div>
                                {showAuthorDropdown && filteredAuthors.length > 0 && (
                                    <div className="absolute left-6 right-6 top-[calc(100%-12px)] z-50 max-h-60 overflow-y-auto bg-background border border-foreground/20 rounded-xl shadow-2xl divide-y divide-foreground/10">
                                        {filteredAuthors.map((author) => (
                                            <button
                                                key={author.name}
                                                type="button"
                                                onMouseDown={(e) => {
                                                    e.preventDefault();
                                                    setGuestName(author.name);
                                                    setShowAuthorDropdown(false);
                                                    if (errors.author) setErrors(prev => ({ ...prev, author: "" }));
                                                }}
                                                className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-foreground/10 transition-colors cursor-pointer"
                                            >
                                                {author.image ? (
                                                    <img
                                                        src={author.image}
                                                        alt={author.name}
                                                        className="w-8 h-8 rounded-full object-cover bg-white border border-foreground/15 shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center text-xs font-bebas text-foreground/60 shrink-0">
                                                        {author.name.charAt(0).toUpperCase()}
                                                    </div>
                                                )}
                                                <span className="font-oswald text-sm text-foreground">{author.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {errors.author && (
                                    <p className="mt-2 text-sm font-oswald text-red flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4" />
                                        {errors.author}
                                    </p>
                                )}
                            </div>

                            <div className="bg-foreground/5 backdrop-blur-sm border border-foreground/10 rounded-2xl p-6">
                                <label htmlFor="emailInput" className="block font-oswald text-sm tracking-widest uppercase text-foreground/80 mb-3">
                                    Email <span className="text-red">*</span>
                                </label>
                                <input
                                    type="email"
                                    id="emailInput"
                                    value={guestEmail}
                                    onChange={(e) => {
                                        setEmailTouched(true);
                                        setGuestEmail(e.target.value);
                                        if (errors.email) setErrors(prev => ({ ...prev, email: "" }));
                                    }}
                                    placeholder="author@example.com"
                                    className="w-full px-4 py-3 bg-foreground/5 border border-foreground/20 rounded-xl font-oswald text-base text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-red transition-colors"
                                />
                                {errors.email && (
                                    <p className="mt-2 text-sm font-oswald text-red flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4" />
                                        {errors.email}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Submit Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 pt-4">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex-1 flex items-center justify-center gap-3 px-8 py-4 bg-red hover:bg-red/90 disabled:bg-red/50 text-white font-oswald font-bold tracking-widest uppercase rounded-xl transition-all duration-300 shadow-lg shadow-red/30"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                                        <span>{SUBMISSION_STEPS[submittingStep]}</span>
                                    </>
                                ) : (
                                    <>
                                        <Upload className="w-5 h-5" />
                                        {t('form.submitButton')}
                                    </>
                                )}
                            </button>
                            <Link href="/blogs-and-articles" className="flex-1">
                                <button
                                    type="button"
                                    className="w-full px-8 py-4 bg-foreground/5 hover:bg-foreground/10 text-foreground font-oswald font-bold tracking-widest uppercase rounded-xl transition-all duration-300 border border-foreground/20"
                                >
                                    {t('form.cancel')}
                                </button>
                            </Link>
                        </div>
                    </form>

                    {/* Guidelines - At Bottom */}
                    <div className="mt-16 max-w-3xl mx-auto">
                        <div className="bg-foreground/5 backdrop-blur-sm border border-foreground/10 rounded-2xl p-8 space-y-8">
                            {/* Pitch Section */}
                            {t.raw('guidelines.pitch') && Array.isArray(t.raw('guidelines.pitch')) && (
                                <div className="space-y-4">
                                    {(t.raw('guidelines.pitch') as string[]).map((paragraph, index) => (
                                        <p key={index} className="font-oswald text-base text-foreground/70 leading-relaxed">
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>
                            )}

                            <div className="pt-4 border-t border-foreground/10">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-12 h-12 rounded-xl bg-blue/20 flex items-center justify-center border border-blue/30">
                                        <BookOpen className="w-6 h-6 text-blue" />
                                    </div>
                                    <h3 className="font-bebas text-3xl text-foreground">{t('guidelines.title')}</h3>
                                </div>
                                
                                {t.raw('guidelines.rulesHeader') && (
                                    <p className="font-oswald text-lg text-foreground/80 mb-6">
                                        {t('guidelines.rulesHeader')}
                                    </p>
                                )}

                                <ul className="space-y-6">
                                    {(t.raw('guidelines.items') as string[]).map((item, index) => (
                                        <li key={index} className="flex items-start gap-3">
                                            <div className="mt-1 bg-emerald-500/20 rounded-full p-1">
                                                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                                            </div>
                                            <span 
                                                className="font-oswald text-sm text-foreground/70 leading-relaxed"
                                                dangerouslySetInnerHTML={{ __html: item }}
                                            />
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Back Button at Bottom */}
                    <div className="flex justify-center mt-12 relative z-10">
                        <Link href="/blogs-and-articles">
                            <button className="group relative bg-transparent border border-foreground/70 text-foreground px-12 py-4 text-sm font-bold tracking-[0.2em] uppercase font-oswald overflow-hidden transition-all hover:border-foreground/50 isolate cursor-pointer">
                                <span className="relative z-10 group-hover:text-background transition-colors duration-300">{t('backToArticles')}</span>
                                <div className="absolute inset-0 bg-foreground transform scale-y-0 origin-top group-hover:scale-y-100 group-hover:origin-bottom transition-transform duration-500 ease-out -z-10"></div>
                            </button>
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
