
# Add international phone validation
from app.phone_validator import phone_validator

@router.post("/send-verification-code")
async def send_verification_code_international(request: PhoneVerificationRequest):
    """Send verification code to international phone number"""
    try:
        # Validate international phone number
        validation_result = phone_validator.validate_phone_number(request.phone_number)
        
        if not validation_result.is_valid:
            raise HTTPException(
                status_code=400,
                detail=validation_result.error_message
            )
        
        # Use normalized phone number
        normalized_phone = validation_result.normalized_number
        country_code = validation_result.country_code
        
        # Log the country for analytics
        logger.info(f"Sending verification code to {country_code}: {normalized_phone}")
        
        # Continue with existing Firebase logic...
        # (rest of the function remains the same)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error sending verification code: {e}")
        raise HTTPException(status_code=500, detail="Failed to send verification code")

@router.post("/verify-phone")
async def verify_phone_international(request: PhoneVerificationRequest):
    """Verify international phone number with code"""
    try:
        # Validate international phone number
        validation_result = phone_validator.validate_phone_number(request.phone_number)
        
        if not validation_result.is_valid:
            raise HTTPException(
                status_code=400,
                detail=validation_result.error_message
            )
        
        # Use normalized phone number
        normalized_phone = validation_result.normalized_number
        country_code = validation_result.country_code
        
        # Log the verification attempt
        logger.info(f"Verifying phone from {country_code}: {normalized_phone}")
        
        # Continue with existing verification logic...
        # (rest of the function remains the same)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error verifying phone: {e}")
        raise HTTPException(status_code=500, detail="Failed to verify phone")

@router.get("/supported-countries")
async def get_supported_countries():
    """Get list of supported countries for phone verification"""
    try:
        countries = phone_validator.get_supported_countries()
        return {
            "status": "success",
            "countries": countries,
            "total": len(countries)
        }
    except Exception as e:
        logger.error(f"Error getting supported countries: {e}")
        raise HTTPException(status_code=500, detail="Failed to get supported countries")
