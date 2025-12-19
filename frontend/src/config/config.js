import { Rectangle } from "cesium";

//Cesium的access token
export const DEFAULT_ION_TOKEN =
   'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIxNzVlN2Q3NS00MThkLTRmZTYtYjhmOC1lNDgxZjk0NmY3MjQiLCJpZCI6Mjg2NDA1LCJpYXQiOjE3NDI1NDk3MDJ9.XggBWq7OSVt7PU5IYyAFwf8diJwyXRHxDwZnYy0jRwg';

// 默认视角为祖国上空
export const DEFAULT_VIEW_RECTANGLE = Rectangle.fromDegrees(
  70.0,
  -20.0,
  140.0,
  90.0
);