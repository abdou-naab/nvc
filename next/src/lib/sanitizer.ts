import DOMPurify from "dompurify";

interface Data {
  [key: string]: any;
}

export const sanitizeData = (data: Data): Data => {
  const sanitizedData: Data = {};

  for (const key in data) {
    if (typeof data[key] === "string") {
      sanitizedData[key] = DOMPurify.sanitize(data[key]);
    } else {
      sanitizedData[key] = data[key];
    }
  }
  return sanitizedData;
};
