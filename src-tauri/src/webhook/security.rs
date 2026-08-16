use hmac::{Hmac, Mac};
use sha2::Sha256;

type HmacSha256 = Hmac<Sha256>;

pub struct WebhookSecurity;

impl WebhookSecurity {
    pub fn verify_signature(app_secret: &str, payload: &[u8], signature_header: Option<&str>) -> bool {
        let signature_str = match signature_header {
            Some(s) => s,
            None => return false,
        };

        let signature_hex = if let Some(stripped) = signature_str.strip_prefix("sha256=") {
            stripped
        } else {
            signature_str
        };

        let expected_bytes = match hex::decode(signature_hex) {
            Ok(b) => b,
            Err(_) => return false,
        };

        let mut mac = match HmacSha256::new_from_slice(app_secret.as_bytes()) {
            Ok(m) => m,
            Err(_) => return false,
        };

        mac.update(payload);
        mac.verify_slice(&expected_bytes).is_ok()
    }
}
