
export const emailUI = {
  confirmEmail: ({ otp }) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
      <h2 style="color: #333;">Confirm Your Email</h2>
        <p style="color: #555;">Thank you for registering! Please use the following OTP to confirm your email address:</p>
        <div style="display: inline-block; padding: 10px 20px; background-color: #f0f0f0; border-radius: 5px; margin-top: 20px;">
          <span style="font-size: 24px; font-weight: bold; color: #007BFF;">${otp}</span>
        </div>
        <p style="font-size: 14px; color: #999; margin-top: 20px;">This OTP is valid for the next 5 minutes. Please do not share it with anyone.</p>
      </div>
    `,
  forgetPassword: ({ otp }) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
      <h2 style="color: #333;">Reset Your Password</h2>
      <p style="color: #555;">You have requested to reset your password. Please use the following OTP to proceed:</p>
      <div style="display: inline-block; padding: 10px 20px; background-color: #f0f0f0; border-radius: 5px; margin-top: 20px;">
        <span style="font-size: 24px; font-weight: bold; color: #007BFF;">${otp}</span>
      </div>
      <p style="font-size: 14px; color: #999; margin-top: 20px;">This OTP is valid for the next 5 minutes. Please do not share it with anyone.</p>
    </div>
    `,
    apply2SV: ({ otp }) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
      <h2 style="color: #333;">Two-Step Verification Code</h2>
      <p style="color: #555;">Please use the following code to complete the verification process:</p>
      <div style="display: inline-block; padding: 10px 20px; background-color: #f0f0f0; border-radius: 5px; margin-top: 20px;">
        <span style="font-size: 24px; font-weight: bold; color: #007BFF;">${otp}</span>
      </div>
      <p style="font-size: 14px; color: #999; margin-top: 20px;">This code is valid for the next 5 minutes. Please do not share it with anyone.</p>
    </div>
    `,
    confirmLogin2FA: ({ otp }) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
      <h2 style="color: #333;">Two-Step Verification Code</h2>
      <p style="color: #555;">Please use the following code to complete the verification process:</p>
      <div style="display: inline-block; padding: 10px 20px; background-color: #f0f0f0; border-radius: 5px; margin-top: 20px;">
        <span style="font-size: 24px; font-weight: bold; color: #007BFF;">${otp}</span>
      </div>
      <p style="font-size: 14px; color: #999; margin-top: 20px;">This code is valid for the next 5 minutes. Please do not share it with anyone.</p>
    </div>
    `,
    
};
