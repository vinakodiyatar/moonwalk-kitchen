import * as orderService from "../services/order.service.js";

//create orders
export function createOrder(req, res, next) {
  try {
    const order = orderService.createOrder(req.body);
    return res.status(201).json(order);
  } catch (error) {
    next(error);
  }
}
//get spefici order
export function getOrder(req, res, next) {
  console.log("req.params.id",req.params.id)
  try {
    const order = orderService.getOrder(req.params.id);
    return res.status(200).json(order);
  } catch (error) {
    next(error);
  }
}
//mark order as complete
export function completeOrder(req, res, next) {
  try {
    const result = orderService.completeOrder(req.params.id);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
