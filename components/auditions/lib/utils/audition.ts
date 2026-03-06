import { RoleData } from "../../components/CreateAudition/CreateAudition";

const JUNIOR_ARTIST_ROLE_CATEGORY_ID =
    "72bd52ae-5853-4337-ab5f-c65632a38106";

export function prepareAuditionFormData(
    role: RoleData,
    projectId: string,
): FormData {
    const formData = new FormData();
    formData.append("project_setup", projectId);
    formData.append("type", role.roleType || "cast_actor");

    if (role.has_audition_timing) {
  formData.append("has_audition_timing", "true");

  if (role.audition_start_time) {
    formData.append("audition_start_time", role.audition_start_time);
  }

  if (role.audition_end_time) {
    formData.append("audition_end_time", role.audition_end_time);
  }
}

    if (role.roleFor === "Crew") {
        // ===== CREW SPECIFIC FIELDS =====
        if (role.department) formData.append("subdepartment", role.department);
        if (role.position) formData.append("title", role.position);
        if (role.yearsExperience)
            formData.append("experience_level", role.yearsExperience);
        if (role.numberOfOpenings)
            formData.append("num_of_opening", role.numberOfOpenings.toString());
        if (role.technicalRequirements)
            formData.append("description", role.technicalRequirements);

        // Software requirements (array)
        if (role.softwareTools && role.softwareTools.length > 0) {
            role.softwareTools.forEach((tool, index) => {
                console.log("Appending software tool:", tool);
                formData.append(`software_requirements[${index}]`, tool);
            });
        }

        if (role.otherSoftwares?.some((t) => typeof t === "string"))
            formData.append("other_softwares", role.otherSoftwares.join(", "));
        if (role.equipmentAccess)
            formData.append("equipments", role.equipmentAccess);

        // Audition Details
        if (role.auditionFormat)
            formData.append("audition_format", role.auditionFormat);
        if (role.auditionLocation)
            formData.append("audition_location", role.auditionLocation);
        if (role.auditionStartDate)
            formData.append("audition_start_date", role.auditionStartDate);
        if (role.auditionEndDate)
            formData.append("audition_end_date", role.auditionEndDate);
        if (role.callbackDate)
            formData.append("callback_date", role.callbackDate);

        // Production Details
        if (role.shootingCity)
            formData.append("shooting_city", role.shootingCity);
        if (role.shootingCountry)
            formData.append("shooting_country", role.shootingCountry);
        if (role.shootingLocation)
            formData.append("location_info", role.shootingLocation);

        // Travel options (array)
        if (role.travelRequired && role.travelRequired.length > 0) {
            role.travelRequired.forEach((travel, index) => {
                formData.append(`travel_option[${index}]`, travel);
            });
        }

        if (role.shootingStartDate)
            formData.append("shooting_start_date", role.shootingStartDate);
        if (role.shootingEndDate)
            formData.append("shooting_end_date", role.shootingEndDate);
        if (role.totalShootDays)
            formData.append("total_days", role.totalShootDays.toString());

        // Payment Details
        appendPaymentData(formData, role, "crew_technician");
    } else {
        // ===== CAST SPECIFIC FIELDS =====
        if (role.role_category)
            formData.append("role_category", role.role_category);
        const isJuniorArtist =
            role.role_category === JUNIOR_ARTIST_ROLE_CATEGORY_ID;
        if (!isJuniorArtist && role.characterName) {
            formData.append("title", role.characterName);
        }
        if (isJuniorArtist) formData.append("title", "Junior Artists")
        if (!isJuniorArtist) {
            if (role.gender)
                formData.append("gender", role.gender.toLowerCase());
            if (role.ageRangeMin)
                formData.append("age_from", role.ageRangeMin.toString());
            if (role.ageRangeMax)
                formData.append("age_to", role.ageRangeMax.toString());
        }

        if (role.characterDescription)
            formData.append("description", role.characterDescription);

        // Character Info
        if (role.characterArc)
            formData.append("character_info[character_arc]", role.characterArc);
        if (role.sceneCount)
            formData.append("character_info[scenes]", role.sceneCount);
        if (role.relationshipToProtagonist)
            formData.append(
                "character_info[main_char_relation]",
                role.relationshipToProtagonist,
            );
        if (role.characterType)
            formData.append("character_info[character_type]", role.characterType);
        if (role.dialogueType)
            formData.append("character_info[dialogue_amount]", role.dialogueType);

        // Physical Attributes
        if (role.heightMin)
            formData.append("physical_attributes[height_min]", role.heightMin);
        if (role.heightMax)
            formData.append("physical_attributes[height_max]", role.heightMax);
        if (role.weightRequirement)
            formData.append(
                "physical_attributes[weight_build_note]",
                role.weightRequirement,
            );



        // Body type array
        if (role.build && role.build.length > 0) {
            role.build.forEach((item, index) => {
                formData.append(`physical_attributes[body_type][${index}]`, item);
            });
        }

        // Skin tone array
        if (role.skinTone && role.skinTone.length > 0) {
            role.skinTone.forEach((item, index) => {
                formData.append(`physical_attributes[skin_tone][${index}]`, item);
            });
        }

        // Ethnicity array
        if (role.ethnicity && role.ethnicity.length > 0) {
            role.ethnicity.forEach((item: any, index) => {
                formData.append(`physical_attributes[ethnicity][${index}]`, item.id);
            });
        }

        if (role.hairType)
            formData.append("physical_attributes[hair_type]", role.hairType);
        if (role.facialHair)
            formData.append("physical_attributes[hair_facial]", role.facialHair);
        if (role.distinctiveFeatures)
            formData.append(
                "physical_attributes[distinctive_feature]",
                role.distinctiveFeatures,
            );

        // Skill Requirements
        if (role.languageFluency && role.languageFluency.length > 0) {
            role.languageFluency.forEach((lang, index) => {
                formData.append(
                    `skill_requirements[language_skills][${index}]`,
                    lang,
                );
            });
        }

        if (role.actingSkills && role.actingSkills.length > 0) {
            role.actingSkills.forEach((skill, index) => {
                formData.append(`skill_requirements[acting_skills][${index}]`, skill);
            });
        }

        if (role.physicalSkills && role.physicalSkills.length > 0) {
            role.physicalSkills.forEach((skill, index) => {
                formData.append(
                    `skill_requirements[physical_skills][${index}]`,
                    skill,
                );
            });
        }

        if (role.musicalSkills && role.musicalSkills.length > 0) {
            role.musicalSkills.forEach((skill, index) => {
                formData.append(
                    `skill_requirements[musical_skills][${index}]`,
                    skill,
                );
            });
        }

        if (role.otherTalents)
            formData.append("skill_requirements[other_talents]", role.otherTalents);

        // ===== JUNIOR ARTIST GROUPS =====
        if (isJuniorArtist) {
            role.juniorArtistGroups?.forEach((group: any, groupIndex: number) => {
                formData.append(
                    `audition_group[${groupIndex}][number_of_people]`,
                    group.numberOfPeople.toString()
                );

                formData.append(
                    `audition_group[${groupIndex}][gender]`,
                    group.gender.toLowerCase()
                );

                formData.append(
                    `audition_group[${groupIndex}][age_min]`,
                    group.ageMin.toString()
                );

                formData.append(
                    `audition_group[${groupIndex}][age_max]`,
                    group.ageMax.toString()
                );

                // Body type
                if (group.build?.length > 0) {
                    group.build.forEach((b: string, i: number) => {
                        formData.append(
                            `audition_group[${groupIndex}][body_type][${i}]`,
                            b
                        );
                    });
                }

                // Skin tone
                if (group.skinTone?.length > 0) {
                    group.skinTone.forEach((tone: string, i: number) => {
                        formData.append(
                            `audition_group[${groupIndex}][skin_tone][${i}]`,
                            tone
                        );
                    });
                }

                // Ethnicity
                if (group.ethnicity?.length > 0) {
                    group.ethnicity.forEach((eth: string, i: number) => {
                        formData.append(
                            `audition_group[${groupIndex}][ethnicity][${i}]`,
                            eth
                        );
                    });
                }

                // Cloth sets
                if (group.clothSets?.length > 0) {
                    group.clothSets.forEach((set: string, i: number) => {
                        formData.append(
                            `audition_group[${groupIndex}][cloth_set][${i}]`,
                            set
                        );
                    });
                }
            });
        }

        if (isJuniorArtist && role.pickUp) {
            const p = role.pickUp;

            // Pickup details
            if (p.pickup_address)
                formData.append("pick_up[pickup_address]", p.pickup_address);

            if (p.pick_up_city)
                formData.append("pick_up[pick_up_city]", p.pick_up_city);

            if (p.pick_up_pincode)
                formData.append("pick_up[pick_up_pincode]", p.pick_up_pincode);

            if (p.pick_up_state)
                formData.append("pick_up[pick_up_state]", p.pick_up_state);

            if (p.pick_up_google_map_location)
                formData.append(
                    "pick_up[pick_up_google_map_location]",
                    p.pick_up_google_map_location
                );

            if (p.pick_up_time)
                formData.append("pick_up[pick_up_time]", p.pick_up_time);

            // Drop-off details
            if (p.drop_off_address)
                formData.append("pick_up[drop_off_address]", p.drop_off_address);

            if (p.drop_off_city)
                formData.append("pick_up[drop_off_city]", p.drop_off_city);

            if (p.drop_off_pincode)
                formData.append("pick_up[drop_off_pincode]", p.drop_off_pincode);

            if (p.drop_off_state)
                formData.append("pick_up[drop_off_state]", p.drop_off_state);

            if (p.drop_off_google_map_location)
                formData.append(
                    "pick_up[drop_off_google_map_location]",
                    p.drop_off_google_map_location
                );

            if (p.drop_off_time)
                formData.append("pick_up[drop_off_time]", p.drop_off_time);
        }

        // Experience Requirements
        if (role.experienceLevel)
            formData.append(
                "experience_requirements[experience_level]",
                role.experienceLevel,
            );
        if (role.trainingRequired)
            formData.append(
                "experience_requirements[training]",
                role.trainingRequired,
            );

        if (role.previousWorkType && role.previousWorkType.length > 0) {
            role.previousWorkType.forEach((type, index) => {
                formData.append(`experience_requirements[work_type][${index}]`, type);
            });
        }

        // Union & Legal
        if (role.unionAffiliation)
            formData.append("union_affiliation", role.unionAffiliation);
        if (role.unionJurisdiction)
            formData.append("union_jurisdiction", role.unionJurisdiction);
        if (role.unionWaiver) formData.append("open_to_non_union_member", "true");

        // Content Requirements
        if (role.intimacyLevel)
            formData.append(
                "content_requirements[intimacy_level]",
                role.intimacyLevel,
            );
        if (role.nudityLevel)
            formData.append("content_requirements[nudity_level]", role.nudityLevel);
        if (role.intimacyCoordinator)
            formData.append("content_requirements[intimacy_coordination]", "true");
        if (role.specialEffects)
            formData.append("content_requirements[special_effect]", "true");
        if (role.sensitiveContent)
            formData.append(
                "content_requirements[sensitive_content]",
                role.sensitiveContent,
            );

        // Audition Details
        if (role.auditionFormat)
            formData.append("audition_format", role.auditionFormat);
        if (role.auditionStartDate)
            formData.append("audition_start_date", role.auditionStartDate);
        if (role.auditionEndDate)
            formData.append("audition_end_date", role.auditionEndDate);
        if (role.callbackDate)
            formData.append("callback_date", role.callbackDate);
        if (role.auditionLocation)
            formData.append("audition_address", role.auditionLocation);
        if (role.auditionCity)
            formData.append("audition_city", role.auditionCity);
        if (role.auditionPinCode)
            formData.append("audition_pin_code", role.auditionPinCode);
        if (role.auditionState)
            formData.append("audition_state", role.auditionState);

        // Additional audition fields
        if (role.preparationMaterial)
            formData.append("what_to_prepare", role.preparationMaterial);

        // Production Details
        if (role.shootingStartDate)
            formData.append("shooting_start_date", role.shootingStartDate);
        if (role.workDaysPerWeek)
            formData.append("work_day_per_week", role.workDaysPerWeek);
        if (role.shootingEndDate)
            formData.append("shooting_end_date", role.shootingEndDate);
        if (role.totalShootDays)
            formData.append("total_days", role.totalShootDays.toString());
        if (role.shootingCity)
            formData.append("shooting_city", role.shootingCity);
        if (role.shootingCountry)
            formData.append("shooting_country", role.shootingCountry);
        if (role.shootingLocation)
            formData.append("location_info", role.shootingLocation);
        if (role.auditionSlides)
            formData.append("script", role.auditionSlides as File);

        // Payment Details
        appendPaymentData(formData, role, "cast_actor");
    }

    return formData;

}

export function appendPaymentData(
    formData: FormData,
    role: RoleData,
    roleType: "cast_actor" | "crew_technician",
): void {
    if (role.paymentBasis)
        formData.append("payment[payment_basis]", role.paymentBasis);
    if (role.compensationType)
        formData.append("payment[payment_type]", role.compensationType.id);
    if (role.rateAmount)
        formData.append("payment[total_amount]", role.rateAmount);
    if (role.advancePayment)
        formData.append("payment[advance_payment]", role.advancePayment);
    if (role.paymentSchedule)
        formData.append("payment[balance_payment]", role.paymentSchedule);
    if (role.paymentStructure)
        formData.append("payment[payment_structure]", role.paymentStructure);
    if (role.payment_made_in)
        formData.append("payment[payment_made_in]", role.payment_made_in);

    if (roleType === "cast_actor") {
        if (role.overtimeRate)
            formData.append("payment[over_time_rate]", role.overtimeRate);
        if (role.holidayRate)
            formData.append("payment[holiday_rate]", role.holidayRate);
        // ===== SELF TAPE SPECS =====
if (role.selfTapeSpecs) {
  const s = role.selfTapeSpecs;

  if (typeof s.videoFormat === "boolean") {
    formData.append(
      "video_format",
      String(s.videoFormat)
    );
  }

  if (s.maxLength) {
    formData.append(
      "max_length",
      s.maxLength
    );
  }

  if (typeof s.slateRequired === "boolean") {
    formData.append(
      "slate_required",
      String(s.slateRequired)
    );
  }

  if (s.backgroundType) {
    formData.append(
      "background_type",
      s.backgroundType
    );
  }

  if (s.uploadPlatform) {
    formData.append(
      "upload_platform",
      s.uploadPlatform
    );
  }
}
    }

    // CUSTOMS
    if(role.advance_payment_custom) 
        formData.append("payment[advance_payment_custom]", role.advance_payment_custom);
    if(role.payment_schedule_custom)     formData.append("payment[payment_schedule_custom]", role.payment_schedule_custom);
    if(role.holiday_rate_custom)
        formData.append("payment[holiday_rate_custom]", role.holiday_rate_custom);
    if(role.over_time_rate_custom)
        formData.append("payment[over_time_rate_custom]", role.over_time_rate_custom);
    if(role.payment_made_in_custom)
        formData.append("payment[payment_made_in_custom]", role.payment_made_in_custom);

    

   // Additional Compensation
const compensations = role.custom_additional_compensations;

if (compensations && Object.keys(compensations).length > 0) {
  formData.append(
    "payment[custom_additional_compensations]",
    JSON.stringify(compensations)
  );
}
    
    // Additional Payment Terms
    if (role.rateNegotiable)
        formData.append("payment[rate_negotiable]", "true");
    if (role.tdsApplicable) formData.append("payment[tds_applicable]", "true");
    if (role.gstBillRequired)
        formData.append("payment[gst_bill_required]", "true");
    if (role.paymentNotes)
        formData.append("payment[payment_description]", role.paymentNotes);

    if (role.perDiem) {
        formData.append("payment[travel_allowances]", role.perDiem);
        if (role.perDiemAmount)
            formData.append(
                "payment[travel_allowances_amount]",
                role.perDiemAmount,
            );
    }

    if (role.meals) formData.append("payment[food_on_set]", role.meals);
    if (role.transportation)
        formData.append("payment[transport]", role.transportation);
    if (role.accommodation)
        formData.append("payment[accommodation]", role.accommodation);
    if (role.travelExpenses)
        formData.append("payment[out_station_travel_covered]", "true");
    if (role.insuranceProvided)
        formData.append("payment[insurance_provided]", "true");

    if (roleType === "cast_actor") {
        if (role.internshipDuration)
            formData.append(
                "payment[internship_duration]",
                role.internshipDuration,
            );
        if (role.learningObjectives)
            formData.append("payment[learning_objective]", role.learningObjectives);
        if (role.supervision)
            formData.append("payment[mentorship]", role.supervision);
        if (role.certificateProvided)
            formData.append("payment[certificate_provided]", "true");
        if (role.collegeCredit)
            formData.append("payment[college_credit_available]", "true");
    }
}

export function mapRawToPipelineApplication(api: any) {
    return {
        id: api.id,
        status: api.application_status,

        applicantName:
            api.user_details?.screen_name ||
            api.user_details?.user?.full_name ||
            "—",

        applicantPhoto: api.user_details?.image || "",

        applicantEmail: api.user_details?.user?.email ?? "—",
        applicantPhone: api.user_details?.user?.mobile ?? "—",

        roleName:
            api.user_details?.user?.sub_department?.name ||
            api.user_details?.user?.department?.name ||
            "—",

        projectTitle: "—", // API me nahi hai abhi

        location:
            api.user_details?.location ||
            api.user_details?.city ||
            "—",

        ageMin: api.user_details?.playing_age_min,
        ageMax: api.user_details?.playing_age_max,

        gender: api.user_details?.user?.gender ?? "—",

        experience:
            api.user_details?.cast_experiences?.total_experience ||
            // api.user_details?.cast_experiences?.total_experience ||
            "—",

        coverLetter: api.note || "—",

        portfolioLink: null,
        videoLink: null,

        resume: api.application_file?.[0]?.file_url || null,

        appliedDate:
            api.application_history?.[0]?.created_at ||
            api.user_details?.created_at,

        lastUpdated:
            api.application_history?.[api.application_history.length - 1]?.created_at ||
            api.user_details?.created_at,

        agreementStatus: "Not Initiated",
    };
}
