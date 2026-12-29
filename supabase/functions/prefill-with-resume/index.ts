import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import JSZip from "https://esm.sh/jszip@3.10.1";
import { getCallerUserId } from "../_shared/caller.ts";
function fileUrlLooksLike(url, extension) {
  try {
    return new URL(url).pathname.toLowerCase().endsWith(extension);
  } catch  {
    return url.toLowerCase().includes(extension);
  }
}
function isOwnStorageUrl(url, supabaseUrl) {
  try {
    const { origin, pathname } = new URL(url);
    return origin === new URL(supabaseUrl).origin && pathname.startsWith("/storage/v1/object/");
  } catch  {
    return false;
  }
}
function isPdfFile(contentType, url) {
  return contentType.includes("pdf") || fileUrlLooksLike(url, ".pdf");
}
function isDocxFile(contentType, url) {
  return contentType.includes("wordprocessingml") || contentType.includes("officedocument.word") || fileUrlLooksLike(url, ".docx");
}
/**
 * Gemini does not accept DOCX as inline input, so extract plain text
 * from word/document.xml inside the zip package.
 */ async function extractTextFromDocx(bytes) {
  const zip = await JSZip.loadAsync(bytes);
  const documentFile = zip.file("word/document.xml");
  if (!documentFile) {
    throw new Error("Invalid DOCX: missing word/document.xml");
  }
  const xml = await documentFile.async("string");
  return xml.replace(/<\/w:p>/g, "\n").replace(/<w:tab\b[^/]*\/>/g, "\t").replace(/<w:br\b[^/]*\/>/g, "\n").replace(/<w:t\b[^>]*>/g, "").replace(/<\/w:t>/g, "").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
/** Chunked base64 — spreading a full PDF into fromCharCode overflows the stack. */ function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for(let i = 0; i < bytes.length; i += chunkSize){
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}
function corsHeaders() {
  return {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, x-secret-key, content-type"
  };
}
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders()
    }
  });
}
const GEMINI_MODEL = "gemini-3.8-flash";
const GEMINI_URL = (apiKey)=>`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
const PREFILL_JSON_SCHEMA = `
You must respond with ONLY a valid JSON object (no markdown, no code fence). Use this exact structure. Use null or empty string or empty array for missing data. Do NOT invent or hallucinate any field.

{
  "basic_info": {
    "first_name": "",
    "last_name": "",
    "email": "",
    "phone": "",
    "summary": "",
	"address_line1": "",
	"address_line2": "",
    "city": "",
    "province": "",
    "country": "",
	"postal_code": "",
	"expected_salary": "",
  },
  "education": [
    {
      "school": "",
      "degree": "",
      "field_of_study": "",
      "start_date": "",
      "end_date": "",
      "gpa": ""
    }
  ],
  "work_experience": [
    {
      "company": "",
      "title": "",
      "location": "",
      "start_date": "",
	  "currently_working": false,
    "employment_type": "",
      "end_date": "",
      "description": ""
    }
  ],
  "projects": [
    {
      "project_name": "",
      "start_date": "",
      "end_date": "",
      "description": ""
    }
  ],
  "links": [
    {
      "url": "",
      "link_type": ""
    }
  ],
  "additional_info": {
    "languages": [],
    "certifications": []
  },
  "skills_categories": [
    {
      "category_name": "",
      "skills": []
    }
  ]
}`;
function buildPrompt(resumeContent) {
  return `You are a resume parser. Extract structured information from the resume text below.

Rules:
- Extract ONLY information that is clearly stated in the resume. Do NOT guess, infer, or hallucinate.
- For any field not present, use null, empty string "", or empty array [] as appropriate.
- Dates: use YYYY-MM or YYYY format when possible; otherwise leave as found.
- summary: professional summary or objective if present; otherwise empty string.
- description in work_experience and projects: key responsibilities or bullet points as a single string.
- skills, languages, certifications: arrays of strings. Only include what is explicitly listed.
- links: only include URLs explicitly mentioned (LinkedIn, GitHub, portfolio, etc.).

Resume content:
${resumeContent.slice(0, 50000)}

${PREFILL_JSON_SCHEMA}`;
}
/**
 * Normalize a value to Supabase/Postgres date format (YYYY-MM-DD) or null.
 */ function toSupabaseDate(value) {
  if (value == null || typeof value !== "string") return null;
  const s = value.trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}$/.test(s)) return `${s}-01`;
  if (/^\d{4}$/.test(s)) return `${s}-01-01`;
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return null;
}
const handleSaveToDatabase = async (supabase, userId, data)=>{
  // BASIC INFO
  const basicInfo = data.basic_info;
  const { data: existedBasicInfo, error: existedBasicInfoError } = await supabase.from("users").select("*").eq("id", userId).maybeSingle();
  if (existedBasicInfoError) {
    console.error("Basic info query error:", existedBasicInfoError);
    throw new Error("Failed to query basic info");
  }
  const { error: basicInfoError } = await supabase.from("users").update({
    first_name: basicInfo.first_name || existedBasicInfo?.first_name,
    last_name: basicInfo.last_name || existedBasicInfo?.last_name,
    email: basicInfo.email || existedBasicInfo?.email,
    phone: basicInfo.phone || existedBasicInfo?.phone,
    address_line1: basicInfo.address_line1 || existedBasicInfo?.address_line1,
    address_line2: basicInfo.address_line2 || existedBasicInfo?.address_line2,
    city: basicInfo.city || existedBasicInfo?.city,
    province: basicInfo.province || existedBasicInfo?.province,
    country: basicInfo.country || existedBasicInfo?.country,
    postal_code: basicInfo.postal_code || existedBasicInfo?.postal_code,
    expected_salary: Number(basicInfo.expected_salary) || existedBasicInfo?.expected_salary,
    summary: basicInfo.summary || existedBasicInfo?.summary
  }).eq("id", userId);
  if (basicInfoError) {
    console.error("Basic info save error:", basicInfoError);
    throw new Error("Failed to save basic info");
  }
  // EDUCATION
  const education = data.education;
  // Delete all existing education for the user
  const { error: educationDeleteError } = await supabase.from("user_educations").delete().eq("user_id", userId);
  if (educationDeleteError) {
    console.error("Education delete error:", educationDeleteError);
    throw new Error("Failed to delete education");
  }
  // Insert new education (dates normalized to Supabase date format YYYY-MM-DD)
  const { error: educationInsertError } = await supabase.from("user_educations").insert(education.map((edu)=>{
    return {
      user_id: userId,
      degree: edu.degree,
      field_of_study: edu.field_of_study,
      start_date: toSupabaseDate(edu.start_date),
      end_date: toSupabaseDate(edu.end_date),
      description: edu.description,
      gpa: edu.gpa,
      school: edu.school
    };
  }));
  if (educationInsertError) {
    console.error("Education insert error:", educationInsertError);
    throw new Error("Failed to insert education");
  }
  // WORK EXPERIENCE
  const workExperience = data.work_experience;
  // Delete all existing work experience for the user
  const { error: workExperienceDeleteError } = await supabase.from("user_work_experiences").delete().eq("user_id", userId);
  if (workExperienceDeleteError) {
    console.error("Work experience delete error:", workExperienceDeleteError);
    throw new Error("Failed to delete work experience");
  }
  // Insert new work experience (dates normalized to Supabase date format YYYY-MM-DD)
  const { error: workExperienceInsertError } = await supabase.from("user_work_experiences").insert(workExperience.map((exp)=>{
    return {
      user_id: userId,
      company: exp.company,
      title: exp.title,
      location: exp.location,
      currently_working: exp.currently_working,
      start_date: toSupabaseDate(exp.start_date),
      end_date: toSupabaseDate(exp.end_date),
      description: exp.description
    };
  }));
  if (workExperienceInsertError) {
    console.error("Work experience insert error:", workExperienceInsertError);
    throw new Error("Failed to insert work experience");
  }
  // PROJECTS
  const projects = data.projects;
  // Delete all existing projects for the user
  const { error: projectsDeleteError } = await supabase.from("user_projects").delete().eq("user_id", userId);
  if (projectsDeleteError) {
    console.error("Projects delete error:", projectsDeleteError);
    throw new Error("Failed to delete projects");
  }
  // Insert new projects
  const { error: projectsInsertError } = await supabase.from("user_projects").insert(projects.map((proj)=>{
    return {
      user_id: userId,
      project_name: proj.project_name,
      start_date: toSupabaseDate(proj.start_date),
      end_date: toSupabaseDate(proj.end_date),
      description: proj.description
    };
  }));
  if (projectsInsertError) {
    console.error("Projects insert error:", projectsInsertError);
    throw new Error("Failed to insert projects");
  }
  // LINKS
  const links = data.links;
  // Delete all existing links for the user
  const { error: linksDeleteError } = await supabase.from("user_links").delete().eq("user_id", userId);
  if (linksDeleteError) {
    console.error("Links delete error:", linksDeleteError);
    throw new Error("Failed to delete links");
  }
  // Insert new links
  const { error: linksInsertError } = await supabase.from("user_links").insert(links.map((link)=>{
    return {
      user_id: userId,
      url: link.url,
      link_type: link.link_type
    };
  }));
  if (linksInsertError) {
    console.error("Links insert error:", linksInsertError);
    throw new Error("Failed to insert links");
  }
  // SKILLS
  // Delete all existing skills categories for the user
  const { error: skillsCategoriesDeleteError } = await supabase.from("user_skill_categories").delete().eq("user_id", userId);
  if (skillsCategoriesDeleteError) {
    console.error("Skills categories delete error:", skillsCategoriesDeleteError);
    throw new Error("Failed to delete skills categories");
  }
  // Delete all existing skills for the user
  const { error: skillsDeleteError } = await supabase.from("user_skills").delete().eq("user_id", userId).eq("is_from_org_resume", true);
  if (skillsDeleteError) {
    console.error("Skills delete error:", skillsDeleteError);
    throw new Error("Failed to delete skills");
  }
  const skillsCategories = data.skills_categories;
  // Create new skills categories in the database
  for (const category of skillsCategories){
    const { data: skillsCategoriesData, error: skillsCategoriesCreateError } = await supabase.from("user_skill_categories").insert({
      user_id: userId,
      name: category.category_name
    }).select("id").single();
    if (skillsCategoriesCreateError) {
      console.error("Skills categories create error:", skillsCategoriesCreateError);
      throw new Error("Failed to create skills categories");
    }
    const skillsCategoryId = skillsCategoriesData?.id;
    if (!skillsCategoryId) {
      console.error("Skills category ID not found");
      throw new Error("Failed to get skills category ID");
    }
    // Insert new skills
    const { error: skillsInsertError } = await supabase.from("user_skills").insert(category.skills.map((skill)=>{
      return {
        user_id: userId,
        name: skill,
        is_from_org_resume: true,
        category_id: skillsCategoryId
      };
    }));
    if (skillsInsertError) {
      console.error("Skills insert error:", skillsInsertError);
      throw new Error("Failed to insert skills");
    }
  }
  // ADDITIONAL INFO
  const additionalInfo = data.additional_info ?? {};
  // Update additional info
  const { error: additionalInfoUpdateError } = await supabase.from("user_additional_info").update({
    languages: additionalInfo.languages ?? [],
    certifications: additionalInfo.certifications ?? []
  }).eq("user_id", userId);
  if (additionalInfoUpdateError) {
    console.error("Additional info update error:", additionalInfoUpdateError);
    throw new Error("Failed to update additional info");
  }
  return {
    success: true,
    data: "Successfully prefilled with resume"
  };
};
Deno.serve(async (req)=>{
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders()
    });
  }
  if (req.method !== "POST") {
    return jsonResponse({
      success: false,
      error: "Method not allowed"
    }, 405);
  }
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    return jsonResponse({
      success: false,
      error: "GEMINI_API_KEY not configured"
    }, 500);
  }
  let body;
  try {
    body = await req.json();
  } catch  {
    return jsonResponse({
      success: false,
      error: "Invalid JSON body"
    }, 400);
  }
  const userId = body?.userId;
  if (!userId || typeof userId !== "string" || userId.trim() === "") {
    return jsonResponse({
      success: false,
      error: "userId is required"
    }, 400);
  }
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !supabaseServiceKey) {
    return jsonResponse({
      success: false,
      error: "Supabase configuration missing"
    }, 500);
  }
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  if (await getCallerUserId(supabase, req) !== userId) {
    return jsonResponse({
      success: false,
      error: "Sign in to fill your profile"
    }, 403);
  }
  const { data: resumeRow, error: resumeError } = await supabase.from("resumes").select("id, original_file_url, parsed_text").eq("user_id", userId).order("updated_at", {
    ascending: false
  }).limit(1).maybeSingle();
  if (resumeError) {
    console.error("Resume query error:", resumeError);
    return jsonResponse({
      success: false,
      error: "Failed to fetch resume"
    }, 500);
  }
  if (!resumeRow) {
    return jsonResponse({
      success: false,
      error: "Resume not found"
    }, 404);
  }
  let resumeContent;
  if (resumeRow.original_file_url && typeof resumeRow.original_file_url === "string") {
    // Users can edit this URL, so only fetch files from our own storage.
    if (!isOwnStorageUrl(resumeRow.original_file_url, supabaseUrl)) {
      return jsonResponse({
        success: false,
        error: "Resume file must be uploaded to ApplyJet"
      }, 400);
    }
    let fileRes;
    try {
      fileRes = await fetch(resumeRow.original_file_url);
    } catch (e) {
      console.error("File download failed:", e);
      return jsonResponse({
        success: false,
        error: "Failed to download resume file"
      }, 502);
    }
    if (!fileRes.ok) {
      return jsonResponse({
        success: false,
        error: `Resume file download failed: ${fileRes.status}`
      }, 502);
    }
    const contentType = fileRes.headers.get("content-type") || "";
    const fileUrl = resumeRow.original_file_url;
    const isPdf = isPdfFile(contentType, fileUrl);
    const isDocx = isDocxFile(contentType, fileUrl);
    if (isPdf) {
      const arrayBuffer = await fileRes.arrayBuffer();
      const base64 = arrayBufferToBase64(arrayBuffer);
      const payload = {
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: "application/pdf",
                  data: base64
                }
              },
              {
                text: `Extract all text from this PDF resume. Then output structured JSON following this schema. Only include information clearly present in the document. Do not invent anything.\n\n${PREFILL_JSON_SCHEMA}`
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 8192,
          responseMimeType: "application/json"
        }
      };
      const geminiRes = await fetch(GEMINI_URL(apiKey), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      if (!geminiRes.ok) {
        const errText = await geminiRes.text();
        console.error("Gemini API error:", errText);
        return jsonResponse({
          success: false,
          error: "Gemini API failed: " + errText
        }, 502);
      }
      const geminiJson = await geminiRes.json();
      const textPart = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!textPart) {
        return jsonResponse({
          success: false,
          error: "Invalid Gemini response"
        }, 502);
      }
      try {
        const parsed = JSON.parse(textPart.trim());
        await handleSaveToDatabase(supabase, userId, parsed);
        return jsonResponse({
          success: true,
          data: parsed
        }, 200);
      } catch (error) {
    console.error("Something went wrong saving the parsed resume:", error);
        return jsonResponse({
          success: false,
          error: "Invalid JSON in Gemini response"
        }, 502);
      }
    }
    if (isDocx) {
      try {
        const arrayBuffer = await fileRes.arrayBuffer();
        const docxText = await extractTextFromDocx(arrayBuffer);
        if (!docxText) {
          return jsonResponse({
            success: false,
            error: "Could not extract text from DOCX resume"
          }, 400);
        }
        resumeContent = docxText;
      } catch (e) {
        console.error("DOCX extract failed:", e);
        return jsonResponse({
          success: false,
          error: "Failed to parse DOCX resume: " + String(e)
        }, 502);
      }
    } else {
      return jsonResponse({
        success: false,
        error: "Resume has no extracted text and file is not PDF or DOCX. Re-upload the resume."
      }, 400);
    }
  } else if (resumeRow.parsed_text?.trim()) {
    // Pasted resumes have text but no file.
    resumeContent = resumeRow.parsed_text.trim();
  } else {
    return jsonResponse({
      success: false,
      error: "Resume has no extracted text and no original file URL"
    }, 400);
  }
  const prompt = buildPrompt(resumeContent);
  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text: prompt
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 8192,
      responseMimeType: "application/json"
    }
  };
  let geminiRes;
  try {
    geminiRes = await fetch(GEMINI_URL(apiKey), {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
  } catch (e) {
    console.error("Gemini request failed:", e);
    return jsonResponse({
      success: false,
      error: "Gemini request failed: " + String(e)
    }, 502);
  }
  if (!geminiRes.ok) {
    const errText = await geminiRes.text();
    console.error("Gemini API error:", errText);
    return jsonResponse({
      success: false,
      error: "Gemini API error: " + errText
    }, 502);
  }
  let geminiJson;
  try {
    geminiJson = await geminiRes.json();
  } catch  {
    return jsonResponse({
      success: false,
      error: "Invalid Gemini response body"
    }, 502);
  }
  const textPart = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textPart || typeof textPart !== "string") {
    return jsonResponse({
      success: false,
      error: "Invalid Gemini response structure"
    }, 502);
  }
  let parsed;
  try {
    const raw = textPart.trim().replace(/^```json\s*|\s*```$/g, "");
    parsed = JSON.parse(raw);
    await handleSaveToDatabase(supabase, userId, parsed);
  } catch (error) {
    console.error("Something went wrong saving the parsed resume:", error);
    return jsonResponse({
      success: false,
      error: "Invalid JSON in Gemini response"
    }, 502);
  }
  return jsonResponse({
    success: true,
    data: parsed
  }, 200);
});
