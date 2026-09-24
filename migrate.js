const fs = require('fs');
const path = require('path');

const forms = ['OnboardAshram.jsx', 'OnboardHotel.jsx', 'OnboardRestaurant.jsx', 'OnboardLocalVendor.jsx'];

for (const form of forms) {
  const adminPath = path.join('admin_dashboard/src/pages/onboarding', form);
  const staffPath = path.join('staff_panel/src/pages/onboarding', form);
  
  let content = fs.readFileSync(adminPath, 'utf8');
  
  // 1. In handleSubmit, wrap the entityId check
  content = content.replace(
    /if \(\!formData\.entityId\) \{/,
    "if (localStorage.getItem('is_global_staff') === 'true' && !formData.entityId) {"
  );

  // 2. Wrap the Entity Type and Select Entity JSX in is_global_staff check
  // The first div contains "Entity Type"
  const typeLabelRegex = /<div>\s*<label[^>]*>Entity Type<\/label>/;
  content = content.replace(typeLabelRegex, (match) => {
    return `{localStorage.getItem('is_global_staff') === 'true' && (<>\n                ${match}`;
  });

  // The end of the second div is right before the "Description / Background" or similar
  // We can look for the closing of the select, then closing of the div
  // Wait, let's just find the `Select {formData.entityType` and the closing div of that section.
  const selectEntityEndRegex = /(<\/select>\s*<\/div>)\s*<div[^>]*>\s*<label[^>]*>(Description|Bio|About|Details|Address|Owner)/i;
  
  content = content.replace(selectEntityEndRegex, (match, p1) => {
    return `${p1}\n              </>)}\n              ` + match.replace(p1, '').trim();
  });

  // In case formData.entityType condition needs to be adjusted in payload
  content = content.replace(
    /if \(formData\.entityType === 'mandir'\) payload\.mandir_id = formData\.entityId;\s*else payload\.dham_id = formData\.entityId;/,
    `if (localStorage.getItem('is_global_staff') === 'true') {
          if (formData.entityType === 'mandir') payload.mandir_id = formData.entityId;
          else payload.dham_id = formData.entityId;
        }`
  );
  
  fs.writeFileSync(staffPath, content);
  console.log('Updated ' + form);
}
