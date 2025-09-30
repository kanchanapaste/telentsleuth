import axiosInstance from "@/utils/axiosInstance";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router";
import { FaGithub, FaLinkedin, FaFilePdf } from "react-icons/fa";
import { MdErrorOutline } from "react-icons/md";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

function ApplicationViewApplicant() {
  const [loading, setLoading] = useState(true);
  const [isApplied, setIsApplied] = useState(false);
  const [isRejected, setIsRejected] = useState(false);
  const [resumeUrl, setResumeUrl] = useState(null);
  const [github, setGithub] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [inputGithub, setInputGithub] = useState("");
  const [inputLinkedin, setInputLinkedin] = useState("");
  const { id: jobId } = useParams();
  const [questionLoader, setQuestionLoader] = useState(false);
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await axiosInstance.get(
          `/applicant/checkstatus?id=${jobId}`
        );

        const data = res.data.data || {};
        console.log(data);
        setIsApplied(data.isapplied);
        setIsRejected(data.isrejected);
        setResumeUrl(data.resume || null);
        setGithub(data.github || "");
        setLinkedin(data.linkedin || "");
        setStatus(data.status || "");
      } catch (err) {
        console.error("Error checking application status:", err);
        setError("Failed to load application status.");
      } finally {
        setLoading(false);
      }
    };
    checkStatus();
  }, [jobId]);

  const handleResumeChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }
    setResumeFile(file);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!resumeFile) {
      setError("Resume is required.");
      return;
    }

    const formData = new FormData();
    formData.append("jobId", jobId);
    formData.append("resume", resumeFile);
    if (inputGithub) formData.append("github", inputGithub);
    if (inputLinkedin) formData.append("linkedin", inputLinkedin);

    try {
      setSubmitting(true);

      await axiosInstance.post("/applicant/apply", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Application submitted successfully!");
      setIsApplied(true);
      setGithub(inputGithub);
      setLinkedin(inputLinkedin);
    } catch (err) {
      console.error("Application failed:", err);
      setError("Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  const getquestions = async () => {
    try {
      setQuestionLoader(true);
      const response = await axiosInstance.get(
        `/applicant/getquestions?id=${jobId}`,
        {
          responseType: "blob",
        }
      );
      if (response) {
        console.log(response);

        const url = window.URL.createObjectURL(
          new Blob([response.data], { type: "application/pdf" })
        );
        const a = document.createElement("a");
        a.href = url;
        a.download = "questions.pdf";
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setQuestionLoader(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40 text-blue-600">
        <AiOutlineLoading3Quarters className="animate-spin mr-2" />
        <span>Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center text-red-600 p-4 justify-center">
        <MdErrorOutline className="text-2xl mr-2" />
        <span>{error}</span>
      </div>
    );
  }

  if (isApplied) {
    return (
      <div className="w-2xl mx-auto mt-8 h-[90vh] flex justify-center items-center">
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-green-600">✅ Already Applied</CardTitle>
            {status && (
              <p className="text-sm text-muted-foreground">
                Current status: <span className="font-medium">{status}</span>
              </p>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={() => getquestions()} disabled={questionLoader}>
              {" "}
              {questionLoader ? "gettingquestions....." : "get questions"}
            </Button>
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline flex items-center gap-2"
              >
                <FaFilePdf className="text-red-600" />
                View Submitted Resume
              </a>
            )}
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline flex items-center gap-2"
              >
                <FaGithub />
                GitHub Profile
              </a>
            )}
            {linkedin && (
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline flex items-center gap-2"
              >
                <FaLinkedin />
                LinkedIn Profile
              </a>
            )}
            {isRejected && (
              <p className="text-red-600 text-center">
                ❌ Your application was rejected.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex justify-center h-[90vh] items-center mt-10 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-xl text-center text-gray-600">
            Apply for Job
          </CardTitle>
          {/* Placeholder Job Info */}
          <p className="text-sm text-muted-foreground text-center">
            Position: <strong>Frontend Developer</strong>
            <br />
            Company: <strong>TechCorp Inc.</strong>
            <br />
            Location: <strong>Remote</strong>
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center text-red-500 text-sm">
                <MdErrorOutline className="mr-1" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1">
              <Label htmlFor="resume">Resume (PDF only)</Label>
              <Input
                id="resume"
                type="file"
                accept=".pdf"
                onChange={handleResumeChange}
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="github">GitHub Link (optional)</Label>
              <Input
                id="github"
                type="url"
                value={inputGithub}
                onChange={(e) => setInputGithub(e.target.value)}
                placeholder="https://github.com/yourname"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="linkedin">LinkedIn Link (optional)</Label>
              <Input
                id="linkedin"
                type="url"
                value={inputLinkedin}
                onChange={(e) => setInputLinkedin(e.target.value)}
                placeholder="https://linkedin.com/in/yourname"
              />
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? (
                <div className="flex items-center justify-center gap-2">
                  <AiOutlineLoading3Quarters className="animate-spin" />
                  Submitting...
                </div>
              ) : (
                "Submit Application"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default ApplicationViewApplicant;
