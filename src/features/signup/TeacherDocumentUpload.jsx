/* eslint-disable no-unused-vars */
import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useRegisterMutation } from "../../redux/endpoints/authApi";
import Button from "../../components/ui/Button";
import buttonBG from "../../assets/images/Buttonbordersecoundary.png";
import loginBorder from "../../assets/images/login page border.svg";
import logo from "../../assets/images/MainLogo.png";
import { motion } from "framer-motion";
import {
  UploadCloud,
  FileText,
  X,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

const ALLOWED_EXTENSIONS = ["pdf", "png", "jpg", "jpeg"];
const MAX_FILE_SIZE_MB = 15;

const TeacherDocumentUpload = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();

  const registrationData = location.state?.registrationData;

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const validateAndSetFile = (selectedFile) => {
    setError("");
    if (!selectedFile) return;

    const ext = selectedFile.name.split(".").pop()?.toLowerCase();
    if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
      setError("Invalid file type. Please upload a PDF, PNG, JPG, or JPEG file.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`File size must be under ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    setFile(selectedFile);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleClearFile = () => {
    setFile(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const extractApiError = (err) => {
    const fieldErrors = err?.data?.errors;
    if (fieldErrors && typeof fieldErrors === "object") {
      const firstKey = Object.keys(fieldErrors)[0];
      const firstMsg = Array.isArray(fieldErrors[firstKey])
        ? fieldErrors[firstKey][0]
        : fieldErrors[firstKey];
      if (firstMsg) return firstMsg;
    }
    return err?.data?.message || "Registration failed. Please try again.";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please upload your teacher verification document to continue.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", registrationData.name);
      formData.append("email", registrationData.email);
      formData.append("password", registrationData.password);
      if (registrationData.password_confirmation) {
        formData.append("password_confirmation", registrationData.password_confirmation);
      }
      formData.append("role", "Teacher");
      formData.append("teacher_document", file);

      const response = await register(formData).unwrap();

      setSubmittedInfo({
        message:
          response?.message ||
          "Registration Successful. Your teacher document is pending admin approval.",
        user: response?.data?.user || {
          name: registrationData.name,
          email: registrationData.email,
          teacher_status: "pending",
        },
      });
    } catch (err) {
      console.error("Teacher registration error:", err);
      setError(extractApiError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  const floatingAnimation = {
    y: [0, -5, 0],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: "easeInOut",
    },
  };

  return (
    <div className="min-h-[calc(100vh-81px)] flex items-center justify-center p-4 py-12">
      <motion.div
        className="max-w-[500px] w-full overflow-visible relative"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Decorative ambient glow */}
        <div className="absolute inset-0 overflow-hidden -z-10 pointer-events-none">
          <motion.div
            className="absolute top-1/4 right-1/4 w-64 h-64 rounded-full bg-yellow-500/10 blur-3xl"
            animate={floatingAnimation}
          />
          <motion.div
            className="absolute bottom-1/4 left-1/4 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl"
            animate={{
              ...floatingAnimation,
              transition: { ...floatingAnimation.transition, delay: 1 },
            }}
          />
        </div>

        <div className="rounded-lg px-8 py-10 sm:px-10 sm:py-12 relative min-h-[540px] flex flex-col justify-center">
          {/* Ornate Border Frame */}
          <div
            className="absolute pointer-events-none"
            style={{
              top: "-10%",
              left: "-10%",
              right: "-10%",
              bottom: "-10%",
              backgroundImage: `url(${loginBorder})`,
              backgroundSize: "95% 95%",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          />

          <div className="relative z-10 w-full">
            {/* Header */}
            <div className="text-center mb-6">
              <motion.div
                className="inline-block mb-3"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
              >
                <img src={logo} alt="Logo" className="h-16 w-auto mx-auto" />
              </motion.div>

              <h1 className="text-center text-white text-3xl font-normal font-Merriweather leading-tight mb-2">
                {!registrationData && !submittedInfo
                  ? "Details Missing"
                  : submittedInfo
                    ? "Application Submitted"
                    : "Teacher Verification"}
              </h1>
              <p className="text-center text-white/80 text-sm font-normal font-Merriweather leading-6">
                {!registrationData && !submittedInfo
                  ? "Complete your basic account details first"
                  : submittedInfo
                    ? "Your account is awaiting administrator review"
                    : "Upload your teaching credential or ID to verify your account"}
              </p>
            </div>

            {!registrationData && !submittedInfo ? (
              <div className="space-y-6 text-center">
                <div className="p-5 border border-[#B49267] bg-[#B49267]/30">
                  <p className="text-white/85 text-sm font-Merriweather leading-relaxed">
                    Please fill out your name, email, and password on the sign-up page before uploading your verification document.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => navigate("/signup")}
                  className="py-5 text-center text-orange-100 text-base font-normal font-Merriweather leading-5 w-full flex items-center justify-center gap-2"
                  style={{ backgroundImage: `url(${buttonBG})` }}
                >
                  <ArrowLeft size={18} />
                  Back to Sign Up
                </Button>
              </div>
            ) : submittedInfo ? (
              <div className="space-y-6">
                <div className="p-5 border border-[#B49267] bg-[#B49267]/30 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#D4A76A]/20 border border-[#D4A76A]/50 text-[#D4A76A] flex items-center justify-center mx-auto">
                    <Clock size={24} />
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-[#D4A76A]/50 text-[#D4A76A] text-xs font-Merriweather uppercase tracking-wider">
                    <CheckCircle2 size={14} />
                    Status: {submittedInfo.user?.teacher_status || "Pending"}
                  </div>
                  <p className="text-white text-sm font-Merriweather leading-relaxed">
                    {submittedInfo.message}
                  </p>
                  <div className="pt-3 border-t border-[#B49267]/40 text-xs text-white/80 font-Merriweather space-y-1">
                    <p>
                      <span className="text-[#D4A76A]">Name:</span>{" "}
                      {submittedInfo.user?.name}
                    </p>
                    <p>
                      <span className="text-[#D4A76A]">Email:</span>{" "}
                      {submittedInfo.user?.email}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="py-5 text-center text-orange-100 text-base font-normal font-Merriweather leading-5 w-full flex items-center justify-center gap-2"
                  style={{ backgroundImage: `url(${buttonBG})` }}
                >
                  Go to Login
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Summary of basic details */}
                <div className="px-4 py-3 border border-[#B49267] bg-[#B49267]/30 flex items-center justify-between gap-3">
                  <div className="text-left min-w-0">
                    <p className="text-white text-sm font-Merriweather truncate">
                      {registrationData.name}
                    </p>
                    <p className="text-white/75 text-xs font-Merriweather truncate">
                      {registrationData.email}
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#D4A76A]/60 bg-[#D4A76A]/15 text-[#D4A76A] text-xs font-Merriweather">
                    <ShieldCheck size={14} />
                    Teacher
                  </span>
                </div>

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {/* Dropzone / Selected file preview */}
                {file ? (
                  <div className="p-4 border border-[#B49267] bg-[#B49267]/30 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 bg-[#D4A76A]/20 border border-[#D4A76A]/50 text-[#D4A76A] flex items-center justify-center shrink-0">
                          <FileText size={20} />
                        </div>
                        <div className="min-w-0 text-left">
                          <p className="text-sm font-Merriweather text-white truncate">
                            {file.name}
                          </p>
                          <p className="text-xs text-white/70 font-Merriweather">
                            {(file.size / (1024 * 1024)).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearFile}
                        className="p-1.5 rounded hover:bg-white/10 text-white/70 hover:text-white transition-colors shrink-0"
                        aria-label="Remove file"
                      >
                        <X size={18} />
                      </button>
                    </div>
                    {previewUrl && (
                      <div className="border border-[#B49267]/60 max-h-36 flex items-center justify-center bg-black/30 overflow-hidden">
                        <img
                          src={previewUrl}
                          alt="Teacher document preview"
                          className="max-h-36 object-contain"
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed p-6 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-2 ${
                      isDragOver
                        ? "border-[#D4A76A] bg-[#D4A76A]/20 scale-[1.01]"
                        : "border-[#B49267] bg-[#B49267]/20 hover:border-[#D4A76A] hover:bg-[#B49267]/30"
                    }`}
                  >
                    <div className="w-11 h-11 rounded-full bg-[#D4A76A]/20 border border-[#D4A76A]/40 text-[#D4A76A] flex items-center justify-center mb-1">
                      <UploadCloud size={22} />
                    </div>
                    <p className="text-sm font-Merriweather text-white">
                      Drag & drop your document here, or{" "}
                      <span className="text-[#D4A76A] underline">browse</span>
                    </p>
                    <p className="text-xs text-white/70 font-Merriweather">
                      PDF, PNG, JPG, JPEG (Max {MAX_FILE_SIZE_MB}MB)
                    </p>
                  </div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-red-400/10 border border-red-400/30"
                  >
                    <p className="text-red-400 text-sm flex items-center gap-2 font-Merriweather">
                      <AlertCircle size={16} className="shrink-0" />
                      {error}
                    </p>
                  </motion.div>
                )}

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    type="submit"
                    className="py-5 text-center text-orange-100 text-base font-normal font-Merriweather leading-5 w-full flex items-center justify-center gap-2"
                    style={{ backgroundImage: `url(${buttonBG})` }}
                    disabled={isLoading || isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <motion.div
                          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                        />
                        Submitting Application...
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={18} />
                        Apply for Registration
                      </>
                    )}
                  </Button>
                </motion.div>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      navigate("/signup", { state: { registrationData } })
                    }
                    className="text-[#D4A76A] hover:text-yellow-300 text-sm font-Merriweather inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={14} />
                    Edit Basic Details
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default TeacherDocumentUpload;
