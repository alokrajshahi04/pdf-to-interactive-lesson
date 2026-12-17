import { NextRequest, NextResponse } from "next/server";
import { getJob } from "@/lib/utils/job-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const jobId = request.nextUrl.searchParams.get("jobId");
  if (!jobId) {
    return NextResponse.json({ error: "Missing jobId" }, { status: 400 });
  }

  const job = await getJob(jobId);
  if (!job) {
    return NextResponse.json(
      { error: "Job not found or expired" },
      { status: 404 }
    );
  }

  // Job records also contain the source URL and private session details.
  const { status, slug, progress, progressType, error } = job;
  return NextResponse.json(
    { status, slug, progress, progressType, error },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
