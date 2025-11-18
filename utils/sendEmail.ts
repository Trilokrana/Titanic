import supabaseAdmin from "@/utils/supabase-admin";
import MailGun from "@/utils/mailgun";
import { defaultEmailPreferences } from "@/data/notificationPreferences";

/**
 * Sends an email if the customer has the preference enabled.
 * @param customerId - ID of the customer
 * @param preferenceKey - The notification key (e.g., "missing_details_reminder")
 * @param mailData - The Mailgun email payload
 */
export const sendNotificationEmail = async (
  customerId: string,
  preferenceKey: string,
  mailData: any
) => {
  try {
    // Fetch customer preferences
    const { data, error } = await supabaseAdmin
      .from("customer_notification_settings")
      .select("EMAIL_PREFERENCES")
      .eq("CUSTOMER_ID", customerId)
      .maybeSingle();

    if (error) {
      console.error("Error fetching preferences:", error);
      return;
    }

    const customerPreferences = data?.EMAIL_PREFERENCES || {};
    const mergedPreferences = {
      ...defaultEmailPreferences,
      ...customerPreferences,
    };

    console.log(mergedPreferences)

    // Only send email if preference is enabled
    if (mergedPreferences[preferenceKey]) {
      await MailGun.messages().send(mailData);
    }
  } catch (error) {
    console.error("Error sending email:", error);
  }
};
