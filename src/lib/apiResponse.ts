import { NextResponse } from "next/server";

export function successResponse(data: any, status = 200) {
  return NextResponse.json(data, { status });
}

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

export function unauthorizedResponse(message = "Unauthorized") {
  return NextResponse.json({ message }, { status: 401 });
}

export function forbiddenResponse(message = "Forbidden") {
  return NextResponse.json({ message }, { status: 403 });
}

export function notFoundResponse(message = "Not Found") {
  return NextResponse.json({ message }, { status: 404 });
}

export function serverErrorResponse(error: any) {
  const message = typeof error === "string" ? error : error?.message || "Internal Server Error";
  console.error("[API SERVER ERROR]", error);
  return NextResponse.json({ message }, { status: 500 });
}
