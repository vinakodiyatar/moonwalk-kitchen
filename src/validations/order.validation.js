import { z } from "zod";

export const createOrderSchema = z.object({
  restaurantId: z
    .number({
      required_error: "restaurantId is required",
      invalid_type_error: "restaurantId must be a number",
    })
    .positive(),

  items: z
    .array(
      z.object({
        dishId: z
          .number({
            required_error: "dishId is required",
            invalid_type_error: "dishId must be a number",
          })
          .positive(),

        quantity: z
          .number({
            required_error: "quantity is required",
            invalid_type_error: "quantity must be a number",
          })
          .positive("quantity must be greater than 0"),
      }),
    )
    .min(1, "At least one item is required"),
  strategy: z.enum(["FIFO_RESOURCE_QUEUE", "SHORTEST_JOB_NEXT"]).optional(),
});


export const orderIdParamSchema = z.object({
  id: z.coerce.number().int().positive({ message: "id must be a positive integer" }),
  strategy: z.enum(["FIFO_RESOURCE_QUEUE", "SHORTEST_JOB_NEXT"]).optional(),
});
