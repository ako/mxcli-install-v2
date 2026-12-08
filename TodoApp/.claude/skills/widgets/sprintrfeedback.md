# Feedback

- **Widget ID:** `SprintrFeedbackWidget.SprintrFeedback`
- **Type:** PLUGGABLEWIDGET
- **Version:** 10.1.0

## MDL Example

```sql
PLUGGABLEWIDGET 'SprintrFeedbackWidget.SprintrFeedback' widget1
```

## Properties

| Property | Type | Required | Default | Values / notes | Group | Description |
|----------|------|----------|---------|----------------|-------|-------------|
| `allowScreenshot` | boolean | Yes | true |  | Project | If you don't want users to send screenshots (for legal reasons, etc.), set this to ‘No’. |
| `submitSuccessImgUrl` | string |  |  |  | Project | You can change the url to customize the image for informing users the feedback has been submitted successfully. |
| `submitFailedImgUrl` | string |  |  |  | Project | You can change the url to customize the image for informing users the feedback has not been submitted successfully. |
| `authenticationMethod` | enumeration | Yes | mendixSSO | `mendixSSO` \| `customAuthentication` | Authentication::Authentication method | Authenticate using |
| `idTokenProviderMf` | string |  |  |  | Authentication::MendixSSO | Microflow that will return the MendixSSO ID token. Skip Custom Authentication if MendixSSO is used in your app. For example, ModuleName.MicroflowName |
| `decryptedTokenValue` | string |  | Value |  | Authentication::MendixSSO | The Value attribute of Decrypted Token of MendixSSO. The default value is "Value". |
| `userProviderMf` | string |  |  |  | Authentication::Custom Authentication | Microflow that will return the User object for authentication. Skip MendixSSO Authentication if custom authentication is used in your app. For example, ModuleName.MicroflowName |
| `userEntity` | string |  | System.User |  | Authentication::Custom Authentication | Entity that contains user name and email address attributes. For example, ModuleName.EntityName |
| `usernameAttribute` | string |  | Name |  | Authentication::Custom Authentication | Username attribute of User Object |
| `emailAttribute` | string |  | Email |  | Authentication::Custom Authentication | Email address attribute of User Object |
| `sprintrapp` | string | Yes | 1 |  | Advanced::Project settings | This is generated automatically. You can find this ID in the Developer Portal > General Settings. |
| `overrideFeedbackServerLocation` | string |  |  |  | Advanced::Project settings | You can configure a custom feedback server location, but Mendix recommends leaving this empty. |
| `foreignObjectRendering` | boolean | Yes | false |  | Advanced::HTML2Canvas screenshot settings | Only enable this when you experience problems with creating screenshots. |
| `scrollableAreaSelector` | string |  | .mx-scrollcontainer-fixed > .mx-scrollcontainer-middle > .mx-scrollcontainer-wrapper |  | Advanced::HTML2Canvas screenshot settings | If you use internal scrolling inside of a div container, screenshot feature might not work correctly. This allows you to specify this area with the CSS selector. |
| `translation_Feedback` | textTemplate |  |  |  | Translation | Feedback |
| `translation_Close` | textTemplate |  |  |  | Translation | Close |
| `translation_Cancel` | textTemplate |  |  |  | Translation | Cancel |
| `translation_Submit` | textTemplate |  |  |  | Translation | Submit |
| `translation_Email_Address` | textTemplate |  |  |  | Translation | Email |
| `translation_Subject` | textTemplate |  |  |  | Translation | Subject |
| `translation_Description` | textTemplate |  |  |  | Translation | Description |
| `translation_Attachment` | textTemplate |  |  |  | Translation | Attachment |
| `translation_Done` | textTemplate |  |  |  | Translation | Done |
| `translation_Enter_screenshot_mode` | textTemplate |  |  |  | Translation | Enter screenshot mode |
| `translation_Upload_from_computer` | textTemplate |  |  |  | Translation | Upload from computer |
| `translation_Take_screenshot` | textTemplate |  |  |  | Translation | Take screenshot |
| `translation_Summarize_feedback_item` | textTemplate |  |  |  | Translation | Summarize your feedback... |
| `translation_Add_as_many_details_as_you_can` | textTemplate |  |  |  | Translation | Add as many details as... |
| `translation_Use_Screenshot_mode_to_take_a_snapshot` | textTemplate |  |  |  | Translation | Use Screenshot mode to... |
| `translation_Your_email_address_is_optional` | textTemplate |  |  |  | Translation | Your email address is optional... |
| `translation_Include_a_screenshot_of_the_current_page` | textTemplate |  |  |  | Translation | Include a screenshot... |
| `translation_Screenshots_have_been_disabled_for_the_feedback_mode` | textTemplate |  |  |  | Translation | Screenshots have bee... |
| `translation_Error` | textTemplate |  |  |  | Translation | Error |
| `translation_Sending_feedback` | textTemplate |  |  |  | Translation | Sending... |
| `translation_Feedback_submitted` | textTemplate |  |  |  | Translation | Thanks for sharing... |
| `translation_Error_creating_a_screenshot` | textTemplate |  |  |  | Translation | Error creating a scr... |
| `translation_Submit_Feedback_Error_Title` | textTemplate |  |  |  | Translation | Error title feedback |
| `translation_Submit_Feedback_Error_Message` | textTemplate |  |  |  | Translation | Error message feedback |

---

Regenerated by `mxcli widget docs` and by `refresh catalog`. For the same data live from the `.mpk` — including anything added by a widget upgrade since this file was written — run `mxcli widget describe sprintrfeedback -p <app.mpr>`.
