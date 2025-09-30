import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosInstance from "@/utils/axiosInstance";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

function ApplicationViewPageRecruiter() {
  const { id } = useParams();
  const [selected, setSelected] = useState([]);
  const [rejected, setRejected] = useState([]);
  const [summaryPopup, setSummaryPopup] = useState(null);
  const [applicantPopup, setApplicantPopup] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get(
          `/recruter/getcandidatebyjobopening?id=${id}`
        );
        if (response?.data) {
          setSelected(response.data.selected);
          setRejected(response.data.rejected);
        }
      } catch (error) {
        console.error("Error fetching candidates:", error);
      }
    };
    fetchData();
  }, [id]);

  const handleSortByFitScore = () => {
    const sorted = [...selected].sort((a, b) => b.fitScore - a.fitScore);
    setSelected(sorted);
  };

  const renderCandidateCard = (candidate) => {
    // Replace backslashes in the resume path and ensure correct public path if hosted
    const resumePath = candidate.resume
      ?.replace(/\\/g, "/")
      .replace(
        "C:/Users/gonda/Desktop/ai-rags/ai-rag1/backend/main-server/public",
        ""
      );
    const resumeURL = `${
      import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"
    }${resumePath}`;

    return (
      <div key={candidate._id} className="border shadow p-4 rounded-xl mb-4">
        <h2 className="text-xl font-semibold">{candidate.applicant.name}</h2>
        <p className="text-sm text-gray-600">{candidate.applicant.email}</p>
        <p className="text-sm text-gray-500">{candidate.status}</p>

        <div className="flex gap-2 mt-3 flex-wrap">
          <Button
            variant="outline"
            onClick={() => setSummaryPopup(candidate)}
            className="bg-blue-100 text-blue-700 hover:bg-blue-200"
          >
            View Summary
          </Button>
          <Button
            variant="outline"
            onClick={() => setApplicantPopup(candidate)}
            className="bg-green-100 text-green-700 hover:bg-green-200"
          >
            View Applicant
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              navigate(
                `/dashboard/chat?id=${id}&applicantId=${candidate.applicant._id}`
              )
            }
            className="bg-purple-100 text-purple-700 hover:bg-purple-200"
          >
            Chart
          </Button>
          {candidate.resume && (
            <Button
              variant="outline"
              onClick={() => window.open(resumeURL, "_blank")}
              className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
            >
              View Resume
            </Button>
          )}
        </div>
      </div>
    );
  };
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Applications for Job ID: {id}</h1>
        <Button
          onClick={handleSortByFitScore}
          className="bg-green-100 text-green-700 hover:bg-green-200"
        >
          Sort using AI (by Fit Score)
        </Button>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Selected Candidates</h2>
        {selected.length === 0 ? (
          <p>No selected candidates.</p>
        ) : (
          selected.map((candidate) =>
            renderCandidateCard(candidate, "selected")
          )
        )}
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-2">Rejected Candidates</h2>
        {rejected.length === 0 ? (
          <p>No rejected candidates.</p>
        ) : (
          rejected.map((candidate) =>
            renderCandidateCard(candidate, "rejected")
          )
        )}
      </div>

      {/* Summary Dialog */}
      <Dialog open={!!summaryPopup} onOpenChange={() => setSummaryPopup(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Candidate Summary</DialogTitle>
          </DialogHeader>
          <DialogDescription className="text-gray-400 text-xl whitespace-pre-wrap">
            {summaryPopup?.summary || "No summary available."}
          </DialogDescription>
        </DialogContent>
      </Dialog>

      {/* Applicant Details Dialog */}
      <Dialog
        open={!!applicantPopup}
        onOpenChange={() => setApplicantPopup(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Applicant Details</DialogTitle>
          </DialogHeader>
          <div className="space-y-1 text-sm text-gray-800">
            <p>
              <strong>Name:</strong> {applicantPopup?.applicant?.name}
            </p>
            <p>
              <strong>Email:</strong> {applicantPopup?.applicant?.email}
            </p>
            <p>
              <strong>Phone:</strong>{" "}
              {applicantPopup?.applicant?.phone || "N/A"}
            </p>
            <p>
              <strong>Experience:</strong>{" "}
              {applicantPopup?.applicant?.experience || "N/A"}
            </p>
            {/* Add more fields if needed */}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ApplicationViewPageRecruiter;
