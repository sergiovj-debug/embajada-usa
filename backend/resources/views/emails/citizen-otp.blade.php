<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Código OTP · Embajada de Venezuela en EE. UU.</title>
</head>
<body style="margin:0;padding:0;background-color:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
        <tr>
            <td align="center">
                <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #E2E8F0;box-shadow:0 18px 40px -20px rgba(6,16,36,0.2);">
                    <tr>
                        <td style="background:#061024;padding:28px 32px;text-align:center;border-bottom:3px solid #C9A227;">
                            <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#E5C65C;font-weight:700;">
                                Embajada de la República Bolivariana de Venezuela
                            </div>
                            <div style="font-size:18px;color:#FFFFFF;font-weight:700;margin-top:6px;">
                                Sección Consular · Washington, D.C.
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:32px;">
                            <p style="margin:0 0 12px;font-size:15px;color:#0F172A;">
                                Hola, <strong>{{ $user->first_names ?: $user->name }}</strong>:
                            </p>
                            <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#475569;">
                                Para confirmar que este correo electrónico te pertenece y habilitar tu acceso al
                                <strong>Registro Consular Único (RCU)</strong> y al <strong>Sistema de Citas</strong>,
                                ingresa el siguiente código de verificación de un solo uso (OTP):
                            </p>

                            <div style="margin:24px 0;padding:20px;border-radius:14px;background:#F8FAFC;border:2px dashed #C9A227;text-align:center;">
                                <div style="font-size:11px;text-transform:uppercase;letter-spacing:1.6px;color:#64748B;margin-bottom:6px;font-weight:600;">
                                    Código de Verificación / Verification Code
                                </div>
                                <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:34px;font-weight:800;letter-spacing:10px;color:#0B1B3B;">
                                    {{ $code }}
                                </div>
                                <div style="font-size:12px;color:#64748B;margin-top:8px;">
                                    Válido por <strong>10 minutos</strong> · Valid for <strong>10 minutes</strong>
                                </div>
                            </div>

                            <hr style="border:none;border-top:1px solid #E2E8F0;margin:24px 0;">

                            <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#475569;">
                                <strong>English:</strong> Enter the 6-digit code above to verify your email address and unlock your
                                Single Consular Registration (RCU) and Appointment Booking account.
                            </p>
                            <p style="margin:12px 0 0;font-size:12px;line-height:1.5;color:#94A3B8;">
                                Si usted no solicitó este código, puede ignorar este mensaje. Por seguridad, nunca comparta este código con terceros.
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="background:#F8FAFC;padding:18px 32px;text-align:center;font-size:11px;color:#64748B;border-top:1px solid #E2E8F0;">
                            1099 30th Street, NW, Washington, D.C. 20007 · Portal Consular Digital
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
