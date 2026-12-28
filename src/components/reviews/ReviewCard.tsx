import Image from "next/image";
import { Review } from "@/types";
import { Star, ShieldCheck } from "lucide-react";
import { hostReply } from "@/lib/parody";

interface ReviewCardProps {
  review: Review;
  hostName?: string;
}

export function ReviewCard({ review, hostName = "The host" }: ReviewCardProps) {
  const date = new Date(review.date).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    // Review dates are plain days, parsed as UTC. A local zone west of UTC shows the
    // previous month for the 1st and differs from the server (React #418).
    timeZone: 'UTC'
  });

  return (
    <div className="p-4 bg-card border border-[var(--soot)]">
      <div className="flex items-start gap-3 mb-3">
        {review.userAvatar ? (
          <div className="relative h-10 w-10 rounded-full overflow-hidden bg-muted">
            <Image
              src={review.userAvatar}
              alt={`${review.userName}'s avatar`}
              fill
              className="object-cover"
              sizes="40px"
            />
          </div>
        ) : (
          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold">
            {review.userName.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="font-bold text-foreground">{review.userName}</div>
            {review.verified && (
              <span title="Verified Stay">
                <ShieldCheck className="h-4 w-4 text-primary" aria-label="Verified Stay" />
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < review.rating ? 'text-secondary fill-secondary' : 'text-muted'
                  }`}
                />
              ))}
            </div>
            <span>•</span>
            <span>{date}</span>
          </div>
        </div>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {review.comment}
      </p>
      <div className="mt-3 border-l-2 border-[var(--oxide)] pl-3 text-sm">
        <div className="folio-label mb-1">Response from {hostName}</div>
        <p className="text-muted-foreground italic">{hostReply(review.id, review.rating)}</p>
      </div>
    </div>
  );
}
