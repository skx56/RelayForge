import { createAction } from "@reduxjs/toolkit";
export const reset = createAction("user/logout");
export const update = createAction("app/update");
export const select = createAction("conversation/select");
