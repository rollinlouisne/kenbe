import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

interface ThankYouEmailProps {
  senderName: string;
  receiverName: string;
  message: string;
  referenceId: string;
  category: string;
}

export const ThankYouEmail = ({
  senderName = "Friend",
  receiverName = "your beneficiary",
  message = "Thank you so much!",
  referenceId = "KNB-XXXX",
  category = "Care Transfer",
}: ThankYouEmailProps) => {
  const previewText = `${receiverName} sent you a thank-you note! 💛`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Heart emoji header */}
          <div style={emojiHeader}>💛</div>

          <Heading style={h1}>
            You Made a Difference!
          </Heading>

          <Text style={text}>Hi {senderName},</Text>

          <Text style={text}>
            <strong>{receiverName}</strong> received your care transfer and wanted
            to send you a personal message:
          </Text>

          <Section style={messageContainer}>
            <Text style={messageText}>
              &ldquo;{message}&rdquo;
            </Text>
            <Text style={messageSender}>
              — {receiverName}
            </Text>
          </Section>

          <Section style={detailsContainer}>
            <Text style={detailsText}>
              <strong>Reference:</strong> {referenceId}
              <br />
              <strong>Category:</strong> {category}
            </Text>
          </Section>

          <Text style={text}>
            Your generosity is making a real impact. Thank you for using Kenbe
            to support your loved ones in Haiti.
          </Text>

          <Text style={footer}>
            With gratitude,
            <br />
            The Kenbe Team
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default ThankYouEmail;

const main = {
  backgroundColor: "#fef9f0",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "40px 20px",
  borderRadius: "8px",
  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
  maxWidth: "600px",
};

const emojiHeader = {
  textAlign: "center" as const,
  fontSize: "48px",
  marginBottom: "8px",
};

const h1 = {
  color: "#e28b2a",
  fontSize: "24px",
  fontWeight: "700",
  margin: "0 0 20px",
  textAlign: "center" as const,
};

const text = {
  color: "#3f3f46",
  fontSize: "16px",
  lineHeight: "24px",
  margin: "0 0 16px",
};

const messageContainer = {
  backgroundColor: "#fef3c7",
  borderRadius: "12px",
  padding: "24px",
  margin: "24px 0",
  borderLeft: "4px solid #e28b2a",
};

const messageText = {
  color: "#92400e",
  fontSize: "18px",
  fontStyle: "italic",
  lineHeight: "28px",
  margin: "0 0 8px",
};

const messageSender = {
  color: "#b45309",
  fontSize: "14px",
  fontWeight: "600",
  margin: "0",
  textAlign: "right" as const,
};

const detailsContainer = {
  backgroundColor: "#f4f4f5",
  borderRadius: "6px",
  padding: "16px",
  margin: "24px 0",
};

const detailsText = {
  color: "#27272a",
  fontSize: "14px",
  margin: "0",
  lineHeight: "22px",
};

const footer = {
  color: "#71717a",
  fontSize: "14px",
  lineHeight: "24px",
  margin: "32px 0 0",
};
