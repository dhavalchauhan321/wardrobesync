import mongoose from "mongoose";

// Route params come in as strings. Mongo ids are 24-char hex strings;
// anything else would make Mongoose throw a CastError, which we'd
// rather turn into a clean 400 than a 500.
// The typeof check also rejects objects/arrays smuggled in through a
// JSON body (e.g. { "$ne": "" }).
export function isValidId(id) {
  return (
    typeof id === "string" &&
    /^[a-fA-F0-9]{24}$/.test(id) &&
    mongoose.Types.ObjectId.isValid(id)
  );
}
