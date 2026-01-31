const fs = require('fs');
const path = require('path');

class MarkdownReporter {
  constructor() {
    this.results = [];
  }

  onBegin(config, suite) {
    console.log(`Starting test execution...`);
  }

  onTestEnd(test, result) {
    const testData = {
      title: test.title,
      status: result.status,
      duration: result.duration,
      input: null,
      actual: null,
      expected: null,
      testType: 'positive',
      error: null,
      uiData: null
    };

    // Extract data from test attachments or steps
    if (result.attachments) {
      result.attachments.forEach(attachment => {
        if (attachment.name === 'test-data') {
          try {
            const data = JSON.parse(attachment.body.toString());
            testData.input = data.input;
            testData.actual = data.actual;
            testData.expected = data.expected;
            testData.testType = data.testType || 'positive';
            
            // For UI tests
            if (data.pageTitle) {
              testData.uiData = data;
            }
          } catch (e) {}
        }
      });
    }

    if (result.error) {
      testData.error = result.error.message;
    }

    this.results.push(testData);
  }

  onEnd(result) {
    const reportPath = path.join(__dirname, 'test-report.md');
    const positiveTests = this.results.filter(r => r.testType === 'positive' || r.title.includes('Pass_'));
    const negativeTests = this.results.filter(r => r.testType === 'negative' || r.title.includes('Neg_'));
    const uiTests = this.results.filter(r => r.testType === 'ui' || r.title.includes('UI_'));
    
    let markdown = `# Tamil Translation Tool - Test Execution Report\n\n`;
    markdown += `**Date:** ${new Date().toLocaleString()}\n\n`;
    markdown += `**Total Tests:** ${this.results.length}\n`;
    markdown += `**Passed:** ${this.results.filter(r => r.status === 'passed').length}\n`;
    markdown += `**Failed:** ${this.results.filter(r => r.status === 'failed').length}\n\n`;
    
    markdown += `### Test Breakdown\n`;
    markdown += `- **Positive Tests:** ${positiveTests.length} (Passed: ${positiveTests.filter(r => r.status === 'passed').length})\n`;
    markdown += `- **Negative Tests:** ${negativeTests.length} (Passed: ${negativeTests.filter(r => r.status === 'passed').length})\n`;
    markdown += `- **UI Tests:** ${uiTests.length} (Passed: ${uiTests.filter(r => r.status === 'passed').length})\n\n`;
    markdown += `---\n\n`;

    // Positive Tests Section
    if (positiveTests.length > 0) {
      markdown += `# Positive Tests (${positiveTests.length})\n\n`;
      positiveTests.forEach((test, index) => {
        const statusEmoji = test.status === 'passed' ? '✅' : '❌';
        markdown += `## ${index + 1}. ${test.title}\n\n`;
        markdown += `**Status:** ${statusEmoji} ${test.status.toUpperCase()}\n\n`;
        markdown += `**Duration:** ${test.duration}ms\n\n`;

        if (test.input) {
          markdown += `**Input (English):** \n\`\`\`\n${test.input}\n\`\`\`\n\n`;
        }

        if (test.actual) {
          markdown += `**Website Output (Tamil):** \n\`\`\`\n${test.actual}\n\`\`\`\n\n`;
        }

        if (test.expected) {
          markdown += `**Expected Output (Tamil):** \n\`\`\`\n${test.expected}\n\`\`\`\n\n`;
        }

        if (test.error) {
          markdown += `**Error:**\n\`\`\`\n${test.error}\n\`\`\`\n\n`;
        }

        markdown += `---\n\n`;
      });
    }

    // Negative Tests Section
    if (negativeTests.length > 0) {
      markdown += `# Negative Tests (${negativeTests.length})\n\n`;
      negativeTests.forEach((test, index) => {
        const statusEmoji = test.status === 'passed' ? '✅' : '❌';
        markdown += `## ${index + 1}. ${test.title}\n\n`;
        markdown += `**Status:** ${statusEmoji} ${test.status.toUpperCase()}\n\n`;
        markdown += `**Duration:** ${test.duration}ms\n\n`;

        if (test.input) {
          markdown += `**Input (Invalid):** \n\`\`\`\n${test.input}\n\`\`\`\n\n`;
        }

        if (test.actual) {
          markdown += `**Website Output:** \n\`\`\`\n${test.actual}\n\`\`\`\n\n`;
        }

        if (test.expected) {
          markdown += `**Should NOT Contain:** \n\`\`\`\n${test.expected}\n\`\`\`\n\n`;
        }

        if (test.error) {
          markdown += `**Error:**\n\`\`\`\n${test.error}\n\`\`\`\n\n`;
        }

        markdown += `---\n\n`;
      });
    }

    // UI Tests Section
    if (uiTests.length > 0) {
      markdown += `# UI Tests (${uiTests.length})\n\n`;
      uiTests.forEach((test, index) => {
        const statusEmoji = test.status === 'passed' ? '✅' : '❌';
        markdown += `## ${index + 1}. ${test.title}\n\n`;
        markdown += `**Status:** ${statusEmoji} ${test.status.toUpperCase()}\n\n`;
        markdown += `**Duration:** ${test.duration}ms\n\n`;

        if (test.uiData) {
          markdown += `**UI Test Results:**\n\n`;
          markdown += `- **Page Title:** ${test.uiData.pageTitle}\n`;
          markdown += `- **Input Box Visible:** ${test.uiData.inputBoxVisible ? '✅ Yes' : '❌ No'}\n`;
          markdown += `- **Input Box Editable:** ${test.uiData.inputBoxEditable ? '✅ Yes' : '❌ No'}\n`;
          markdown += `- **Test Input:** \`${test.uiData.testInput}\`\n`;
          markdown += `- **Actual Output:** \`${test.uiData.actualOutput}\`\n`;
          markdown += `- **Screenshot:** ${test.uiData.screenshotPath}\n\n`;
        }

        if (test.error) {
          markdown += `**Error:**\n\`\`\`\n${test.error}\n\`\`\`\n\n`;
        }

        markdown += `---\n\n`;
      });
    }

    fs.writeFileSync(reportPath, markdown);
    console.log(`\n✅ Markdown report generated: ${reportPath}`);
    console.log(`   - Positive Tests: ${positiveTests.length}`);
    console.log(`   - Negative Tests: ${negativeTests.length}`);
    console.log(`   - UI Tests: ${uiTests.length}`);
  }
}

module.exports = MarkdownReporter;
