import * as orderService from "../services/order.service.js";

export function createOrder(req, res) {
  try {
    const order = orderService.createOrder(req.body);

    return res.status(201).json(order);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}
export function getOrder(req, res) {
  try {
    console.log("req.params.id",req.params.id)
    const order = orderService.getOrder(Number(req.params.id));

    return res.json(order);
  } catch (error) {
    return res.status(404).json({
      message: error.message,
    });
  }
}

export function completeOrder(req, res) {
  try {
    const result = orderService.completeOrder(
      Number(req.params.id)
    );

    return res.json(result);
  } catch (error) {
    return res.status(404).json({
      message: error.message,
    });
  }
}