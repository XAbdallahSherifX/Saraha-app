import {
  ACCESS_TOKEN_EXPIRATION_AFTER,
  ACCESS_TOKEN_SECRET,
  DUMMY_PASSWORD,
  GOOGLE_CLIENT_ID,
  REFRESH_TOKEN_EXPIRATION_AFTER,
  REFRESH_TOKEN_SECRET,
} from "../../../config/config.service.js";

import {
  logoutTypeEnum,
  otpTypeEnum,
  providerEnum,
} from "../../common/enums/index.js";
import {
  DEL,
  EXPIRE,
  GET,
  INCR,
  issueAuthTokens,
  KEYS,
  SET,
} from "../../common/services/index.js";

import { create, findOne, User } from "./../../DB/index.js";
import {
  conflictException,
  unauthorizedException,
  successResponse,
  generateHash,
  compare,
  generateEncryption,
  generateToken,
  verifyToken,
  generateOTP,
  emailUI,
  sendEmail,
  badRequestException,
  notFoundException,
} from "./../../common/utils/index.js";
import { OAuth2Client } from "google-auth-library";

const sendAndCacheOTP = async (email, type) => {
  const oldOtp = await GET({ key: `otp:user:${email}:${type}` });
  if (oldOtp) {
    throw badRequestException(
      "An OTP has already been sent. Please wait before requesting a new one.",
    );
  }
  const otp = generateOTP();
  await SET({
    key: `otp:user:${email}:${type}`,
    value: otp,
    seconds: 2 * 60,
  });
  let subject, html;
  if (type === otpTypeEnum.ConfirmEmail) {
    subject = "Email Confirmation OTP";
    html = emailUI.confirmEmail({ otp });
  } else if (type === otpTypeEnum.ForgetPassword) {
    subject = "Forgot Password OTP";
    html = emailUI.forgetPassword({ otp });
  }

  await sendEmail({
    to: email,
    subject,
    html,
  });
  return otp;
};
const deleteAllUserTokens = async (id) => {
  const rts = await KEYS({ pattern: `rt:${id}:*` });
  if (rts.length === 0) {
    return;
  }
  await DEL(rts);
};

export const signup = async (req, res) => {
  const { firstName, lastName, email, password, gender, phone } = req.body;
  const emailExist = await findOne({ filter: { email }, model: User });
  if (emailExist) {
    throw conflictException("Email already exists");
  }
  await sendAndCacheOTP(email, otpTypeEnum.ConfirmEmail);
  const user = await create({
    data: {
      firstName,
      lastName,
      email,
      password: await generateHash(password),
      gender,
      phone: generateEncryption(phone),
    },
    model: User,
  });
  return successResponse({
    res,
    message: "User registered successfully",
    statusCode: 201,
  });
};
export const confirmEmail = async (req, res) => {
  const { email, otp } = req.body;
  const user = await findOne({
    filter: { email, confirmEmail: { $exists: false } },
    model: User,
  });
  if (!user) {
    throw notFoundException("User not found or email already confirmed.");
  }
  const cachedOtp = await GET({
    key: `otp:user:${email}:${otpTypeEnum.ConfirmEmail}`,
  });
  if (!cachedOtp) {
    throw badRequestException("OTP has expired. Please request a new one.");
  }
  const isBlocked = await GET({
    key: `otp:user:${email}:${otpTypeEnum.ConfirmEmail}:Blocked:spams`,
  });
  if (isBlocked) {
    throw badRequestException(
      "you are blocked from confirming otp. Come back later",
    );
  }
  if (!otp || otp !== cachedOtp) {
    const spams = await INCR({
      key: `otp:user:${email}:${otpTypeEnum.ConfirmEmail}:spam`,
    });
    if (spams === 1) {
      await EXPIRE({
        key: `otp:user:${email}:${otpTypeEnum.ConfirmEmail}:spam`,
        seconds: 10 * 60,
      });
    }
    if (spams >= 5) {
      await SET({
        key: `otp:user:${email}:${otpTypeEnum.ConfirmEmail}:Blocked:spams`,
        value: "true",
        seconds: 15 * 60,
      });
      await DEL([
        `otp:user:${email}:${otpTypeEnum.ConfirmEmail}:spam`,
        `otp:user:${email}:${otpTypeEnum.ConfirmEmail}`,
      ]);
      throw badRequestException(
        "Maximum OTP attempts exceeded. Please try again after 15 minutes.",
      );
    }

    throw badRequestException("Invalid OTP. Please try again.");
  }
  user.confirmEmail = new Date();
  await user.save();
  await DEL([
    `otp:user:${email}:${otpTypeEnum.ConfirmEmail}`,
    `otp:user:${email}:${otpTypeEnum.ConfirmEmail}:spam`,
  ]);
  return successResponse({
    res,
    message: "Email confirmed successfully",
    statusCode: 200,
  });
};
export const resendConfirmaEmail = async (req, res) => {
  const { email } = req.body;
  const user = await findOne({
    filter: { email, confirmEmail: { $exists: false } },
    model: User,
  });
  if (!user) {
    throw notFoundException("User not found or email already confirmed.");
  }
  const isBlocked = await GET({
    key: `otp:user:${email}:${otpTypeEnum.ConfirmEmail}:Blocked`,
  });
  if (isBlocked) {
    throw badRequestException("You are blocked. Please try again later.");
  }
  const maxAttemptsValue = await GET({
    key: `otp:user:${email}:${otpTypeEnum.ConfirmEmail}:MaxAttempts`,
  });
  if (!maxAttemptsValue) {
    await SET({
      key: `otp:user:${email}:${otpTypeEnum.ConfirmEmail}:MaxAttempts`,
      value: 1,
      seconds: 8 * 60,
    });
  } else {
    const attempts = maxAttemptsValue;
    if (attempts >= 3) {
      await SET({
        key: `otp:user:${email}:${otpTypeEnum.ConfirmEmail}:Blocked`,
        value: "true",
        seconds: 10 * 60,
      });
      DEL([`otp:user:${email}:${otpTypeEnum.ConfirmEmail}:MaxAttempts`]);
      throw badRequestException(
        "Maximum OTP attempts exceeded. Please try again After 10 minutes.",
      );
    }
    await INCR({
      key: `otp:user:${email}:${otpTypeEnum.ConfirmEmail}:MaxAttempts`,
    });
  }
  await sendAndCacheOTP(email, otpTypeEnum.ConfirmEmail);
  return successResponse({
    res,
    message: "OTP resent successfully",
    statusCode: 200,
  });
};
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await findOne({
    filter: { email },
    model: User,
  });
  if (!user || user.provider === providerEnum.Google) {
    throw new notFoundException("user not found");
  }
  const isBlocked = await GET({
    key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:Blocked`,
  });
  if (isBlocked) {
    throw badRequestException("You are blocked. Please try again later.");
  }
  const maxAttemptsValue = await GET({
    key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:MaxAttempts`,
  });
  if (!maxAttemptsValue) {
    await SET({
      key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:MaxAttempts`,
      value: 1,
      seconds: 8 * 60,
    });
  } else {
    const attempts = maxAttemptsValue;
    if (attempts >= 3) {
      await SET({
        key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:Blocked`,
        value: "true",
        seconds: 10 * 60,
      });
      throw badRequestException(
        "Maximum OTP attempts exceeded. Please try again After 10 minutes.",
      );
    }
    await INCR({
      key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:MaxAttempts`,
    });
  }
  await sendAndCacheOTP(email, otpTypeEnum.ForgetPassword);
  return successResponse({
    res,
    message: "otp sent successfully",
    statusCode: 201,
  });
};
export const confirmForgotPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const user = await findOne({
    filter: { email },
    model: User,
  });

  if (!user) {
    throw notFoundException("User not found");
  }

  const cachedOtp = await GET({
    key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}`,
  });

  if (!cachedOtp) {
    throw badRequestException("OTP has expired. Please request a new one.");
  }

  const isBlocked = await GET({
    key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:Blocked:spams`,
  });

  if (isBlocked) {
    throw badRequestException(
      "You are blocked from resetting your password. Come back later.",
    );
  }

  if (!otp || otp !== cachedOtp) {
    const spams = await INCR({
      key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:spam`,
    });

    if (spams === 1) {
      await EXPIRE({
        key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:spam`,
        seconds: 10 * 60,
      });
    }

    if (spams >= 5) {
      await SET({
        key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:Blocked:spams`,
        value: "true",
        seconds: 15 * 60,
      });
      // Burn both the spam tracker AND the compromised OTP
      await DEL([
        `otp:user:${email}:${otpTypeEnum.ForgetPassword}:spam`,
        `otp:user:${email}:${otpTypeEnum.ForgetPassword}`,
      ]);

      throw badRequestException(
        "Maximum OTP attempts exceeded. Please try again after 15 minutes.",
      );
    }

    throw badRequestException("Invalid OTP. Please try again.");
  }

  // Update credentials
  user.password = await generateHash(newPassword);
  user.changeCredentialsTime = new Date();
  await user.save();

  // Cleanup Redis on success (remove OTP and the spam tracker)
  await DEL([
    `otp:user:${email}:${otpTypeEnum.ForgetPassword}`,
    `otp:user:${email}:${otpTypeEnum.ForgetPassword}:spam`,
  ]);

  // Invalidate previous sessions
  await deleteAllUserTokens(user._id);

  return successResponse({
    res,
    message: "Password reset successfully",
    statusCode: 200,
  });
};
export const resendForgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await findOne({
    filter: { email },
    model: User,
  });
  if (!user) {
    throw notFoundException("User not found");
  }
  const isBlocked = await GET({
    key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:Blocked`,
  });
  if (isBlocked) {
    throw badRequestException("You are blocked. Please try again later.");
  }
  const maxAttemptsValue = await GET({
    key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:MaxAttempts`,
  });
  if (!maxAttemptsValue) {
    await SET({
      key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:MaxAttempts`,
      value: 1,
      seconds: 8 * 60,
    });
  } else {
    const attempts = maxAttemptsValue;
    if (attempts >= 3) {
      await SET({
        key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:Blocked`,
        value: "true",
        seconds: 10 * 60,
      });
      throw badRequestException(
        "Maximum OTP attempts exceeded. Please try again After 10 minutes.",
      );
    }
    await INCR({
      key: `otp:user:${email}:${otpTypeEnum.ForgetPassword}:MaxAttempts`,
    });
  }
  await sendAndCacheOTP(email, otpTypeEnum.ForgetPassword);
  return successResponse({
    res,
    message: "OTP resent successfully",
    statusCode: 200,
  });
};
export const updatePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const user = req.user;
  if (!(await compare(user.password, oldPassword))) {
    throw unauthorizedException("invalid password");
  }
  user.changeCredentialsTime = new Date();
  await deleteAllUserTokens(user._id);
  user.password = await generateHash(newPassword);
  await user.save();
  return successResponse({
    res,
    message: "new password set successfully",
    statusCode: 200,
    data: await issueAuthTokens(user),
  });
};
export const login = async (req, res) => {
  const { email, password } = req.body;
  const attemptKey = `user:${email}:login:attempts`;

  const attempts = await GET({ key: attemptKey });
  if (attempts && parseInt(attempts) >= 5) {
    throw unauthorizedException(
      "Too many failed attempts. Banned for 5 minutes. Come back later.",
    );
  }
  const user = await findOne({
    filter: { email },
    model: User,
  });
  if (!user || user.provider === providerEnum.Google) {
    await compare(DUMMY_PASSWORD, password);
    const newAttempts = await INCR({ key: attemptKey });
    if (newAttempts === 1 || newAttempts === 5) {
      await EXPIRE({ key: attemptKey, seconds: 300 });
    }
    throw unauthorizedException("Invalid login credentials");
  }
  if (!user.confirmEmail) {
    throw unauthorizedException("Please confirm your email before logging in.");
  }
  const isPasswordValid = await compare(user.password, password);
  if (!isPasswordValid) {
    const newAttempts = await INCR({ key: attemptKey });
    if (newAttempts === 1 || newAttempts === 5) {
      await EXPIRE({ key: attemptKey, seconds: 300 });
    }
    throw unauthorizedException("Invalid login credentials");
  }
  await DEL([attemptKey]);
if (user.twoStepVerification) {
  const otp = generateOTP();
  await sendEmail({
    to: user.email,
    subject: "Your Login OTP",
    html: emailUI.confirmLogin2FA({ otp }),
  });
  await SET({
    key: `otp:user:${user.email}:${otpTypeEnum.ConfirmLogin2FA}`,
    value: otp,
    seconds: 2 * 60,
  });
  const tempToken = generateToken({
    payload: { email: user.email },
    signature: ACCESS_TOKEN_SECRET, 
    expiresIn: "5m",
  });
  return successResponse({
    res,
    message: "OTP sent to your email. Please confirm to complete login.",
    statusCode: 200,
    data: { tempToken },
  });
}
  return successResponse({
    res,
    message: "User logged in successfully",
    data: await issueAuthTokens(user),
  });
};
export const confirmLogin2FA = async (req, res) => {
const { tempToken, otp } = req.body;

if (!tempToken) throw unauthorizedException("Temporary token is required");

const decoded = verifyToken({
  token: tempToken,
  signature: ACCESS_TOKEN_SECRET,
});
if (decoded.error) {
  throw unauthorizedException(
    "Invalid or expired temporary token. Please log in again.",
  );
}

const email = decoded.email;

const user = await findOne({
  filter: { email },
  model: User,
});
  const attemptKey = `user:${email}:2SV:attempts`;
  const attempts = await GET({ key: attemptKey });
  if (attempts && parseInt(attempts) >= 5) {
    throw unauthorizedException(
      "Too many failed attempts. Banned for 5 minutes. Come back later.",
    );
  }
  if (!user) {
    throw notFoundException("User not found");
  }

  const cachedOtp = await GET({
    key: `otp:user:${email}:${otpTypeEnum.ConfirmLogin2FA}`,
  });
  if (!cachedOtp) {
    throw badRequestException("OTP has expired. Please request a new one.");
  }
  if (!otp || otp !== cachedOtp) {
    const newAttempts = await INCR({ key: attemptKey });
    if (newAttempts === 1 || newAttempts === 5) {
      await EXPIRE({ key: attemptKey, seconds: 300 });
    }
    throw badRequestException("Invalid OTP. Please try again.");
  }
  await DEL([`otp:user:${email}:${otpTypeEnum.ConfirmLogin2FA}`, attemptKey]);
  return successResponse({
    res,
    message: "OTP confirmed successfully",
    data: await issueAuthTokens(user),
  });
};
export const refreshAuthTokens = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw unauthorizedException("Refresh token is required");

  const decoded = verifyToken({
    token: refreshToken,
    signature: REFRESH_TOKEN_SECRET,
  });
  if (decoded.error || !decoded.jti) {
    throw unauthorizedException("Invalid or expired refresh token.");
  }

  const redisKey = `rt:${decoded.userId}:${decoded.jti}`;
  const rtData = await GET({ key: redisKey });

  if (!rtData) {
    const userToRevoke = await findOne({
      filter: { _id: decoded.userId },
      model: User,
    });
    if (userToRevoke) {
      userToRevoke.changeCredentialsTime = new Date();
      await userToRevoke.save();
      deleteAllUserTokens(decoded.userId);
    }
    throw unauthorizedException(
      "Token reuse detected. All sessions have been revoked for your security. Please log in again.",
    );
  }
  if (rtData.startsWith("rotated:")) {
    const cachedData = rtData.split("rotated:")[1];
    const { cachedAccessToken, cachedRefreshToken } = JSON.parse(cachedData);

    return successResponse({
      res,
      message: "Tokens refreshed successfully (Concurrent request handled)",
      data: {
        accessToken: cachedAccessToken,
        refreshToken: cachedRefreshToken,
      },
    });
  }

  if (rtData !== "valid") {
    throw unauthorizedException("Session expired, revoked, or invalid.");
  }

  const user = await findOne({ filter: { _id: decoded.userId }, model: User });
  if (!user) throw unauthorizedException("User no longer exists.");

  if (user.changeCredentialsTime) {
    const changeTimeSeconds = parseInt(
      user.changeCredentialsTime.getTime() / 1000,
      10,
    );
    if (changeTimeSeconds > decoded.iat) {
      await DEL([redisKey]);
      throw unauthorizedException("Credentials changed. Session revoked.");
    }
  }

  const tokens = await issueAuthTokens(user);
  const cachedTokensData = JSON.stringify({
    cachedAccessToken: tokens.accessToken,
    cachedRefreshToken: tokens.refreshToken,
  });

  await SET({
    key: redisKey,
    value: `rotated:${cachedTokensData}`,
    seconds: 120,
  });

  return successResponse({
    res,
    message: "Tokens refreshed successfully",
    data: tokens,
  });
};
export const googleLogin = async (req, res) => {
  const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

  const { idToken } = req.body;

  if (!idToken) {
    throw badRequestException("Google ID token is required");
  }

  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();

  const { email, given_name, family_name, email_verified, picture } = payload;

  if (!email_verified) {
    throw unauthorizedException("Google email is not verified");
  }

  let user = await findOne({ filter: { email }, model: User });

  if (user) {
    if (user.provider === providerEnum.System) {
      throw conflictException(
        "This email is registered with a password. Please log in using your email and password.",
      );
    }
  } else {
    user = await create({
      data: {
        firstName: given_name,
        lastName: family_name || " ",
        email,
        provider: providerEnum.Google,
        confirmEmail: new Date(),
        profilePicture: picture,
      },
      model: User,
    });
  }
  return successResponse({
    res,
    message: "User logged in successfully",
    data: await issueAuthTokens(user),
  });
};
export const logout = async (req, res) => {
  const { refreshToken, logoutType } = req.body;
  const accessToken = req.accessToken;

  const decodedRT = verifyToken({
    token: refreshToken,
    signature: REFRESH_TOKEN_SECRET,
    options: { ignoreExpiration: true },
  });

  const decodedAT = verifyToken({
    token: accessToken,
    signature: ACCESS_TOKEN_SECRET,
    options: { ignoreExpiration: true },
  });

  if (decodedRT.error || decodedAT.error) {
    throw unauthorizedException("Invalid token provided for logout.");
  }
  if (decodedAT.jti !== decodedRT.jti) {
    throw unauthorizedException("Access token and refresh token do not match.");
  }
  if (logoutType === logoutTypeEnum.ALL) {
    const user = req.user;
    if (user) {
      user.changeCredentialsTime = new Date();
      await user.save();
    }
    await deleteAllUserTokens(decodedRT.userId);
    return successResponse({
      res,
      message: "Successfully logged out from all devices.",
      statusCode: 200,
    });
  }

  if (logoutType === logoutTypeEnum.CURRENT) {
    const currentTimeSeconds = Math.floor(Date.now() / 1000);
    const remainingAtTtl = decodedAT.exp - currentTimeSeconds;

    if (remainingAtTtl > 0) {
      await SET({
        key: `bl_token:${decodedAT.jti}:${decodedAT.userId}`,
        value: "revoked",
        seconds: remainingAtTtl,
      });
    }
    if (decodedRT.jti) {
      await DEL([`rt:${decodedRT.userId}:${decodedRT.jti}`]);
    }

    return successResponse({
      res,
      message: "Logged out successfully from this device.",
      statusCode: 200,
    });
  }

  throw badRequestException("Invalid logout type.");
};
export const apply2SV = async (req, res) => {
  const user = req.user;
  if (user.twoStepVerification) {
    throw badRequestException(
      "2-step verification is already enabled for this account.",
    );
  }
  const otp = generateOTP();
  await sendEmail({
    to: user.email,
    html: emailUI.apply2SV({ otp }),
    subject: "Your 2-Step Verification Code",
  });
  await SET({
    key: `otp:user:${user.email}:${otpTypeEnum.Apply2SV}`,
    value: otp,
    seconds: 2 * 60,
  });
  return successResponse({
    res,
    message:
      "2-step verification code sent to your email. Please verify to enable 2SV.",
  });
};
export const confirmApply2SV = async (req, res) => {
  const user = req.user;
  const attemptKey = `user:${user.email}:2SV:confirm:attempts`;
  const attempts = await GET({ key: attemptKey });
  if (attempts && parseInt(attempts) >= 5) {
    throw unauthorizedException(
      "Too many failed attempts. Banned for 5 minutes. Come back later.",
    );
  }
  const { otp } = req.body;
  if (user.twoStepVerification) {
    throw badRequestException(
      "2-step verification is already enabled for this account.",
    );
  }
  const cachedOtp = await GET({
    key: `otp:user:${user.email}:${otpTypeEnum.Apply2SV}`,
  });
  if (!cachedOtp) {
    throw badRequestException("OTP has expired. Please request a new one.");
  }
  if (!otp || otp !== cachedOtp) {
    const newAttempts = await INCR({ key: attemptKey });
    if (newAttempts === 1 || newAttempts === 5) {
      await EXPIRE({ key: attemptKey, seconds: 300 });
    }
    throw badRequestException("Invalid OTP. Please try again.");
  }
  user.twoStepVerification = true;
  await user.save();
  await DEL([`otp:user:${user.email}:${otpTypeEnum.Apply2SV}`]);
  return successResponse({
    res,
    message: "2-step verification enabled successfully.",
  });
};
