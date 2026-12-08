# Set up your LS AAI account

You log in to BigPicture services with a Life Science AAI ([LS AAI](../services/lsaai.llms.md)) account. The account must also be in your organisation’s [Perun](../services/perun.llms.md) group. Questions? Email the [servicedesk](mailto:servicedesk@bigpicture.eu).

## 1. Register for LS AAI

Start by logging in to [REMS](https://bp-rems.sd.csc.fi/); it takes you to the LS AAI registration. Choose how to log in:

- **Your organisation’s login**, if LS AAI knows your organisation (most universities and some research organisations). Click **Add another organisation** and search for its name: “Helsinki” finds “University of Helsinki”.
- **Otherwise, a generic login:** Google, LinkedIn, ORCID or LS Hostel IdP. Click **Sign in using another institute or account** to see them. With LS Hostel IdP, register with your organisation email address.

If your preferred email in LS AAI isn’t your organisation email, change it in your [LS AAI profile](https://profile.aai.lifescience-ri.eu/profile).

> **IMPORTANT:**
>
> Always log in with the login you registered with. To use another one, first link it to your account in your [LS AAI profile](https://profile.aai.lifescience-ri.eu/).

REMS doesn’t let you fully in until step 2 is done. Then log in again.

## 2. Join your organisation’s Perun group

Ask your organisation’s group administrator to add you to its Perun group. Every BigPicture beneficiary has one; it shows that you work for the organisation. The administrator must add themselves as a member too.

Don’t know your group administrator? Email the [servicedesk](mailto:servicedesk@bigpicture.eu).

## Keep your account active

- **LS AAI membership:** every year or two, LS AAI emails you to renew it. Follow the link in the email, or [renew here](https://signup.aai.lifescience-ri.eu/registrar/?vo=lifescience).
- **Test environment:** services not yet in LS AAI production, such as the submission staging environment, need a separate [test-environment registration](https://signup.aai.lifescience-ri.eu/fed/registrar/?vo=lifescience_test). Renew it every 90 days through the same link; LS AAI emails you a reminder.

## Multi-factor authentication (MFA)

Some services require MFA. If your organisation’s login doesn’t provide it, [link an authenticator app to your LS AAI account](https://docs.google.com/document/d/1l_RLIeVmZZNccU0fwDuSSHaSMVlnMA4XddyZULw7zN4/edit#heading=h.b3p1rl8mrgjf).

## Troubleshooting

Login error messages are not always clear. Check these causes:

- **“Access denied” or “Bigpicture requires that the users are registered into their organisations”:** you’re not in your organisation’s Perun group (step 2), or your LS AAI membership has expired.
- **“Permission denied” on a staging service:** your [test-environment registration](#test-environment) has expired.
- **You logged in with another login than you registered with,** for example ORCID instead of your university: link the two in your [LS AAI profile](https://profile.aai.lifescience-ri.eu/).
- **You have more than one LS AAI account:** your group administrator must add the account you log in with to the Perun group.
- **“Login success … we have no service to forward you to”:** your login expired. Go back to the service’s login page and log in again.
