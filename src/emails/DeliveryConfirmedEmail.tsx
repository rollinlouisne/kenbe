import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

interface DeliveryConfirmedEmailProps {
  senderName: string;
  beneficiaryName: string;
  partnerName: string;
  amount: string;
  referenceId: string;
  proofUrl?: string;
}

export const DeliveryConfirmedEmail = ({
  senderName = "Valued Customer",
  beneficiaryName = "your beneficiary",
  partnerName = "our partner",
  amount = "$0.00",
  referenceId = "KNB-XXXX",
  proofUrl,
}: DeliveryConfirmedEmailProps) => {
  const previewText = `Great news! Your care transfer to ${beneficiaryName} has been delivered.`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Delivery Confirmed! 🎉</Heading>

          <Text style={text}>Hi {senderName},</Text>

          <Text style={text}>
            We&apos;re thrilled to let you know that <strong>{partnerName}</strong> has successfully completed your care transfer of <strong>{amount}</strong> to <strong>{beneficiaryName}</strong>.
          </Text>

          <Section style={detailsContainer}>
            <Text style={detailsText}>
              <strong>Reference ID:</strong> {referenceId}
            </Text>
          </Section>

          {proofUrl && (
            <Section style={proofContainer}>
              <Text style={text}>
                The partner has provided proof of delivery. You can view the receipt or photo below:
              </Text>
              <Link href={proofUrl} style={button}>
                View Proof of Delivery
              </Link>
              <div style={{ marginTop: "20px", textAlign: "center" as const }}>
                 <Img src={proofUrl} alt="Proof of Delivery" style={image} />
              </div>
            </Section>
          )}

          <Text style={text}>
            The funds that were securely held in escrow have now been released to the partner.
          </Text>

          <Text style={footer}>
            Thank you for using Kenbe to support your loved ones in Haiti.
            <br />
            The Kenbe Team
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default DeliveryConfirmedEmail;

const main = {
  backgroundColor: "#f6f9fc",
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

const h1 = {
  color: "#16a34a",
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
};

const proofContainer = {
  margin: "32px 0",
};

const button = {
  backgroundColor: "#16a34a",
  borderRadius: "6px",
  color: "#ffffff",
  display: "inline-block",
  fontSize: "14px",
  fontWeight: "600",
  lineHeight: "1",
  padding: "12px 24px",
  textDecoration: "none",
  textAlign: "center" as const,
};

const image = {
  maxWidth: "100%",
  borderRadius: "8px",
  border: "1px solid #e4e4e7",
  display: "block",
  margin: "0 auto",
};

const footer = {
  color: "#71717a",
  fontSize: "14px",
  lineHeight: "24px",
  margin: "32px 0 0",
};
