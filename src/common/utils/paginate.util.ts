import { Model } from 'mongoose';

export interface PaginationOptions {
  page?: number;
  pageSize?: number;
  sort?: any;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

/**
 * Reusable pagination utility for Mongoose models
 * @param model Mongoose Model
 * @param filter MongoDB filter query
 * @param projection MongoDB projection
 * @param options Pagination options (page, pageSize, sort)
 */
export async function paginate<T>(
  model: Model<any>,
  filter: any = {},
  projection: any = undefined,
  options: PaginationOptions = {},
): Promise<PaginatedResult<T>> {
  const page = Math.max(1, Number(options.page) || 1);
  const pageSize = Math.max(1, Number(options.pageSize) || 10);
  const skip = (page - 1) * pageSize;
  const sort = options.sort || { createdAt: -1 };

  const [total, data] = await Promise.all([
    model.countDocuments(filter).exec(),
    model
      .find(filter)
      .select(projection)
      .sort(sort as any)
      .skip(skip)
      .limit(pageSize)
      .lean()
      .exec(),
  ]);

  return {
    data: data as T[],
    meta: {
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}
