import React from 'react';
import { Star } from 'lucide-react';
import { starFills } from '../lib/rating.ts';

/** Five stars filled to the exact rating (partial last star). Decorative: the rating is also shown as text. */
export const RatingStars: React.FC<{ rating: number; starClassName: string; emptyClassName?: string }> = ({
  rating,
  starClassName,
  emptyClassName = '',
}) => (
  <span className="inline-flex items-center gap-0.5" aria-hidden="true" data-rating-stars={rating}>
    {starFills(rating).map((fill, i) => (
      <span key={i} className="relative inline-block" data-fill={fill}>
        <Star className={`${starClassName} ${emptyClassName}`} />
        {fill > 0 && (
          <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
            <Star className={`${starClassName} fill-amber-400 text-amber-400`} />
          </span>
        )}
      </span>
    ))}
  </span>
);
