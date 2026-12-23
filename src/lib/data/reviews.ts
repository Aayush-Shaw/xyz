import { DuplicateReviewError } from "@/lib/data/errors";
import { getSupabaseClient } from "@/lib/supabase";
import type { ReviewRow } from "@/lib/supabase";
import type { NewReview, Review, Score } from "@/types";

function toScore(value: number): Score {
  if (value === 1 || value === 2 || value === 3 || value === 4 || value === 5) {
    return value;
  }
  throw new Error(`Invalid score value from database: ${value}`);
}

function toReview(row: ReviewRow): Review {
  return {
    id: row.id,
    employeeId: row.employee_id,
    managerId: row.manager_id,
    reviewMonth: row.review_month,
    outputQuality: toScore(row.output_quality),
    attendance: toScore(row.attendance),
    teamwork: toScore(row.teamwork),
    comment: row.comment,
    createdAt: row.created_at,
  };
}

export async function getAllReviews(): Promise<Review[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .order("review_month", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data.map(toReview);
}

export async function getReviewsForEmployee(employeeId: number): Promise<Review[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("employee_id", employeeId)
    .order("review_month", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data.map(toReview);
}

export async function getReviewsForMonth(month: string): Promise<Review[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("review_month", month)
    .order("id", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data.map(toReview);
}

export async function createReview(input: NewReview): Promise<Review> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("reviews")
    .insert({
      employee_id: input.employeeId,
      manager_id: input.managerId,
      review_month: input.reviewMonth,
      output_quality: input.outputQuality,
      attendance: input.attendance,
      teamwork: input.teamwork,
      comment: input.comment,
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new DuplicateReviewError();
    }
    throw new Error(error.message);
  }

  return toReview(data);
}
