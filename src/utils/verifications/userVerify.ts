// import { userService, verificationCodeService } from "src/services/index.js";
// import {
//   ClientError,
//   ConflictError,
//   ForbiddenError,
//   TooManyRequestsError,
// } from "../errors/errors.js";
// import { generateVerificationCode } from "../utils.js";
// import { typeOfCode } from "src/types/verificationCode/verificationCodeTypes.js";
// import { sendVerification } from "../send/sendVerification.js";
// import { IUser } from "src/interfaces/models/user/UserInterface.js";

// // Function to handle user verification
// export const handleUserVerification = async (
//   user: IUser, // IUser, // The user to verify
//   type: typeOfCode, // The type of verification code,
//   usedField: string // The field used to identify the user
// ) => {
//   // Find a verification code for the user
//   const findVerificationCode = await verificationCodeService.getBy({
//     userId: user._id,
//     type: type,
//   });
//   // If a verification code exists and has not expired, throw an error
//   if (
//     findVerificationCode &&
//     findVerificationCode.expiresAt.getTime() > Date.now()
//   ) {
//     // Calculate the time remaining for the verification code to expire
//     const timeRemaining = Math.ceil(
//       (findVerificationCode.expiresAt.getTime() - Date.now()) / 60000
//     );
//     // Throw an error with the time remaining
//     throw new TooManyRequestsError(
//       `A verification code was already sent. Please check your inbox or spam folder. Try again in ${timeRemaining} minutes.`
//     );
//   }
//   // Generate a new verification code
//   const verificationCode = await generateVerificationCode(type, user._id);

//   // Send the verification code
//   await sendVerification(
//     user.email || user.phone,
//     user.email ? "email" : "phone",
//     verificationCode.code
//   );
//   // Throw an error indicating that a new verification code has been sent
//   throw new ForbiddenError(
//     `An account with this ${usedField} already exists but is not verified. A new verification code has been sent.`
//   );
// };
// // Function to check the status of a user account
// export const checkAccountStatus = (user: IUser) => {
//   // Check if the user account is deactivated or blocked
//   if (!user.status) {
//     throw new ClientError(
//       "This account is deactivated. Please contact support.",
//       403,
//       "ACCOUNT_DEACTIVATED"
//     );
//   }
//   // Check if the user account is blocked
//   if (user.isBlocked) {
//     throw new ClientError(
//       "This account is blocked. Please contact support.",
//       403,
//       "ACCOUNT_BLOCKED"
//     );
//   }
// };

// // Function to get an existing user by email or phone
// export const getExistingUser = async (email?: string, phone?: string) => {
//   // Check if an email or phone number is provided
//   if (email) {
//     return await userService.getBy({ email: email });
//   } else if (phone) {
//     return await userService.getBy({ phone: phone });
//   }
// };

// // Function to handle an existing user
// export const handleExistingUser = async (
//   user: any,
//   email?: string,
//   phone?: string
// ) => {
//   // Check if the user exists
//   const usedField = user.email === email ? "email" : "phone";

//   // Handle user verification
//   await handleUserVerification(user, `verify_${usedField}`, usedField);
// };
