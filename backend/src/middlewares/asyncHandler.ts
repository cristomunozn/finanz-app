import { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Express 4 no captura errores de funciones async: sin esto, si la base de datos falla
 * la petición queda colgada. Con esto el error llega al errorHandler (respuesta 500).
 */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };
