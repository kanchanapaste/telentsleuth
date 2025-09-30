const fs = require("fs");
const pdfParse = require("pdf-parse");
const JobOpening = require("../models/jobopenings.model");
const ApplicationModel = require("../models/aplications.model");
const { GoogleGenAI } = require("@google/genai");
const { parse } = require("path");
const ai = new GoogleGenAI({
  apiKey: ""//change,
});
const PDFDocument = require("pdfkit");
const { Readable } = require("stream");
module.exports.handleapplyJob = async (req, res) => {
  try {
    const { jobId } = req.body;
    const { _id } = req.user;
    console.log(_id);
    if (!jobId || !req.file || !req.file.filename) {
      return res
        .status(400)
        .json({ message: "Job ID and resume are required" });
    }

    const filepath = req.file.path;
    const fileData = fs.readFileSync(filepath);
    const resumedata = await pdfParse(fileData);
    const resumeText = resumedata.text;

    const jobdetails = await JobOpening.findById(jobId);
    if (!jobdetails) {
      return res.status(404).json({ message: "Job not found" });
    }

    const jobDescription = `
      Title: ${jobdetails.title}
      Description: ${jobdetails.description}
      Location: ${jobdetails.location}
      Skills Required: ${jobdetails.skills?.join(", ")}
    `;

    const prompt = `
      You are an AI assistant that evaluates if a candidate is a good match for a job.

      Please analyze the resume and the job description and return a JSON like this:
      {
        "fitScore": number (1-100),
        "isFit": boolean,
        "summary": string,
        "candidateDetails": string
      }

      --- Job Details ---
      ${jobDescription}

      --- Candidate Resume ---
      ${resumeText}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    });
    console.log(response.text);
    const text = response.text;
    const parse1 = text.replace(/```json|```/g, "").trim();
    console.log(parse1);
    const parse2 = JSON.parse(parse1);

    const application = await ApplicationModel.create({
      applicant: _id,
      fitScore: parse2.fitScore,
      jobOpening: jobId,
      resume: filepath,
      status: parse2.isFit ? "Applied" : "Rejected",
      summary: parse2.summary,
      candidateDetails: parse2.candidateDetails,
    });
    res.json({
      message: "Job application processed successfully",
      analysis: application,
    });
  } catch (error) {
    console.error("Error applying for job:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports.handleGetallJobopenings = async (req, res) => {
  try {
    const jobOpenings = await JobOpening.find({});
    res.json({
      message: "feached job application",
      data: jobOpenings,
    });
  } catch (error) {
    console.log("error in geting jobopenings", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports.handleGetStatusOfJob = async (req, res) => {
  try {
    const { id } = req.query;
    const { _id: applicantId } = req.user;
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Job application ID is required in query params.",
      });
    }
    const application = await ApplicationModel.findOne({
      jobOpening: id,
      applicant: applicantId,
    });
    if (!application) {
      return res.status(200).json({
        success: true,
        data: {
          isapplied: false,
          isrejected: false,
        },
      });
    }
    return res.status(200).json({
      success: true,
      data: {
        isapplied: true,
        isrejected: application.status === "Rejected",
        status: application.status,
        resume: application.resume,
        github: application.socialMediaLinks.github || null,
        linkedin: application.socialMediaLinks.linkedin || null,
      },
    });
  } catch (error) {
    console.error("Error in handleGetStatusOfJob:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while checking application status.",
      error: error.message,
    });
  }
};

module.exports.handleGetquestions = async (req, res) => {
  const { id } = req.query;
  const { _id: applicantId } = req.user;
  console.log(id);

  try {
    const application = await ApplicationModel.findOne({
      jobOpening: id,
      applicant: applicantId,
    });
    if (!application) {
      return res.status(404).json({ msg: "No application found" });
    }
    const job = await JobOpening.findById(application.jobOpening);
    if (!job) {
      return res.status(404).json({ msg: "Job details not found" });
    }
    const prompt = `
You are a technical interviewer.
Generate 10 interview questions with the qusetion numbers for the candidate based on the job requirements and resume summary below.
The output should be a JSON array of strings.

Job Title: ${job.title}
Required Skills: ${job.skillsRequired.join(", ")}
Resume Summary: ${application.summary}
Candidate Details: ${application.candidateDetails}
`;
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    });
    const text = response.text;
    const parse1 = text.replace(/```json|```/g, "").trim();

    const questions = JSON.parse(parse1);

    const doc = new PDFDocument();
    const stream = new Readable().wrap(doc);

    res.setHeader("Content-Disposition", `attachment; filename=${id}.pdf`);
    res.setHeader("Content-Type", "application/pdf");

    doc.fontSize(20).text(`Interview Questions for ${job.title}\n\n`);

    questions.forEach((q, index) => {
      doc.fontSize(12).text(`${q}\n`);
    });

    doc.end();
    stream.pipe(res);
  } catch (error) {
    console.error("Error in handleGetquestions:", error);
    return res.status(500).json({ msg: "Server error" });
  }
};
