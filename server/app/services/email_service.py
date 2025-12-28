import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional
from loguru import logger
from app.core.config import settings


class EmailService:
    """Service for sending emails via Gmail SMTP"""
    
    @staticmethod
    def send_credentials_email(
        recipient_email: str,
        username: str,
        password: str,
        role: str,
        additional_info: Optional[dict] = None
    ) -> bool:
        """
        Send account credentials email to newly created user
        
        Args:
            recipient_email: Email address of the recipient
            username: Username for login
            password: Plain text password (will be sent securely)
            role: User role (admin, institute, teacher, student)
            additional_info: Optional dict with additional information (e.g., institute name, state)
        
        Returns:
            bool: True if email sent successfully, False otherwise
        """
        try:
            # Check if email is configured
            if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
                logger.warning("Email not configured. Skipping email send.")
                return False
            
            # Create message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = f"Your {role.capitalize()} Account Credentials - SIH-3"
            msg['From'] = f"{settings.EMAIL_FROM_NAME} <{settings.SMTP_USERNAME}>"
            msg['To'] = recipient_email
            
            # Format role name for display
            role_display = role.capitalize()
            if role == "institute":
                role_display = "Institute"
            
            # Build email body
            additional_text = ""
            if additional_info:
                if additional_info.get("institute_name"):
                    additional_text += f"\n\nInstitute: {additional_info['institute_name']}"
                if additional_info.get("state"):
                    additional_text += f"\nState: {additional_info['state']}"
                if additional_info.get("district"):
                    additional_text += f"\nDistrict: {additional_info['district']}"
                if additional_info.get("name"):
                    additional_text += f"\nName: {additional_info['name']}"
            
            # Plain text version
            text = f"""
Dear User,

Your {role_display} account has been successfully created in the SIH-3 system.

Account Details:
- Username: {username}
- Email: {recipient_email}
- Password: {password}
- Role: {role_display}{additional_text}

Please keep these credentials secure and change your password after your first login.

You can now log in to the system using your username or email address along with the password provided above.

If you have any questions or need assistance, please contact the system administrator.

Best regards,
{settings.EMAIL_FROM_NAME}
"""
            
            # HTML version
            html = f"""
<!DOCTYPE html>
<html>
<head>
    <style>
        body {{
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }}
        .header {{
            background-color: #4CAF50;
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 5px 5px 0 0;
        }}
        .content {{
            background-color: #f9f9f9;
            padding: 20px;
            border: 1px solid #ddd;
            border-top: none;
        }}
        .credentials {{
            background-color: white;
            padding: 15px;
            border-left: 4px solid #4CAF50;
            margin: 20px 0;
        }}
        .credential-item {{
            margin: 10px 0;
            padding: 8px;
            background-color: #f5f5f5;
            border-radius: 3px;
        }}
        .label {{
            font-weight: bold;
            color: #555;
        }}
        .warning {{
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 20px 0;
        }}
        .footer {{
            text-align: center;
            margin-top: 20px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #777;
            font-size: 12px;
        }}
    </style>
</head>
<body>
    <div class="header">
        <h1>Account Created Successfully</h1>
    </div>
    <div class="content">
        <p>Dear User,</p>
        <p>Your <strong>{role_display}</strong> account has been successfully created in the SIH-3 system.</p>
        
        <div class="credentials">
            <h3>Account Details:</h3>
            <div class="credential-item">
                <span class="label">Username:</span> {username}
            </div>
            <div class="credential-item">
                <span class="label">Email:</span> {recipient_email}
            </div>
            <div class="credential-item">
                <span class="label">Password:</span> {password}
            </div>
            <div class="credential-item">
                <span class="label">Role:</span> {role_display}
            </div>
            {f'<div class="credential-item"><span class="label">Institute:</span> {additional_info.get("institute_name", "")}</div>' if additional_info and additional_info.get("institute_name") else ''}
            {f'<div class="credential-item"><span class="label">State:</span> {additional_info.get("state", "")}</div>' if additional_info and additional_info.get("state") else ''}
            {f'<div class="credential-item"><span class="label">District:</span> {additional_info.get("district", "")}</div>' if additional_info and additional_info.get("district") else ''}
            {f'<div class="credential-item"><span class="label">Name:</span> {additional_info.get("name", "")}</div>' if additional_info and additional_info.get("name") else ''}
        </div>
        
        <div class="warning">
            <strong>⚠️ Important:</strong> Please keep these credentials secure and change your password after your first login.
        </div>
        
        <p>You can now log in to the system using your username or email address along with the password provided above.</p>
        
        <p>If you have any questions or need assistance, please contact the system administrator.</p>
    </div>
    <div class="footer">
        <p>Best regards,<br>{settings.EMAIL_FROM_NAME}</p>
        <p>This is an automated message. Please do not reply to this email.</p>
    </div>
</body>
</html>
"""
            
            # Attach both versions
            part1 = MIMEText(text, 'plain')
            part2 = MIMEText(html, 'html')
            
            msg.attach(part1)
            msg.attach(part2)
            
            # Send email
            with smtplib.SMTP(settings.SMTP_SERVER, settings.SMTP_PORT) as server:
                server.starttls()
                server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
                server.send_message(msg)
            
            logger.info(f"Credentials email sent successfully to {recipient_email} for {role} account")
            return True
            
        except smtplib.SMTPAuthenticationError as e:
            logger.error(f"SMTP authentication failed: {e}")
            return False
        except smtplib.SMTPException as e:
            logger.error(f"SMTP error while sending email to {recipient_email}: {e}")
            return False
        except Exception as e:
            logger.error(f"Error sending email to {recipient_email}: {e}")
            return False

