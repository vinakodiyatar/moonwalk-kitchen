import * as orderService from "../services/order.service.js";

export function createOrder(req, res, next) {
  try {
    const order = orderService.createOrder(req.body);

    return res.status(201).json(order);
  } catch (error) {
    next(error);
  }
}

export function getOrder(req, res, next) {
  try {
    const order = orderService.getOrder(Number(req.params.id));

    return res.status(200).json(order);
  } catch (error) {
    next(error);
  }
}

export function completeOrder(req, res, next) {
  try {
    const result = orderService.completeOrder(
      Number(req.params.id)
    );

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}