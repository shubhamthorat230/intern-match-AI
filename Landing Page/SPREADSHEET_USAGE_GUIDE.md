# 📊 Spreadsheet Integration Guide

## How to Add More Internship Data via Spreadsheet

Your InternMatch AI now supports adding custom internship data through CSV/Excel files! This allows you to include internships from your own research, company databases, or any other sources.

## 🚀 Quick Start

### Option 1: Use the Web Interface (Recommended)
1. **Run the Streamlit app**: `streamlit run app.py`
2. **Download the template**: Click "📥 Download Template" in the sidebar
3. **Fill in your data**: Add your internship data to the CSV template
4. **Upload your file**: Use the file uploader in the sidebar
5. **Search**: Click "🔍 Find My Perfect Internships" to see results including your data

### Option 2: Use the Template Directly
1. **Generate template**: Run `python3 spreadsheet_integration.py`
2. **Edit the CSV**: Open `internship_template.csv` and add your data
3. **Run the app**: Your data will be automatically included in searches

## 📋 Supported File Formats
- **CSV files** (.csv) - Recommended
- **Excel files** (.xlsx, .xls)

## 🏗️ Required Columns

### Essential Columns (Required)
- **company**: Company name (e.g., "TechStart Inc")
- **position**: Job title (e.g., "Frontend Development Intern")
- **location**: Location or "Remote"

### Recommended Columns (Optional but helpful)
- **description**: Job description
- **tech_stack**: Technologies (comma-separated: "JavaScript, React, Python")
- **domain**: Work area (e.g., "Web Development, Data Science")
- **salary**: Compensation (e.g., "$2000/month", "₹25000/month")
- **duration**: Length (e.g., "3 months", "6 months")
- **experience_level**: "Beginner", "Intermediate", or "Advanced"
- **url**: Application link

## 📝 Sample Data Format

```csv
company,position,location,description,tech_stack,domain,salary,duration,experience_level,url
TechStart Inc,Frontend Development Intern,Remote,Build modern web apps with React,JavaScript,React,TypeScript,Web Development,$2000/month,3 months,Beginner,https://techstart.com/careers
DataFlow Solutions,Data Science Intern,San Francisco CA,Analyze datasets and build ML models,Python,SQL,Pandas,Data Science,$2500/month,6 months,Intermediate,https://dataflow.com/internships
CloudTech Corp,DevOps Engineering Intern,Remote,Learn cloud infrastructure with AWS,Python,Docker,AWS,DevOps,$2200/month,4 months,Beginner,https://cloudtech.com/jobs
```

## 🎯 Smart Data Processing

The system automatically:

### Technology Stack Processing
- **Splits comma-separated values**: "JavaScript, React, Python" → ["JavaScript", "React", "Python"]
- **Normalizes names**: "javascript" → "JavaScript", "nodejs" → "Node.js"
- **Handles common variations**: "reactjs" → "React", "typescript" → "TypeScript"

### Domain Mapping
- **Maps keywords to domains**: "web" → "Web Development", "ml" → "Machine Learning"
- **Supports multiple domains**: "Web Development, Data Science"
- **Auto-detects from description**: Analyzes job text to infer domains

### Experience Level Normalization
- **Standardizes levels**: Maps various terms to "Beginner", "Intermediate", "Advanced"
- **Smart detection**: "junior", "entry" → "Beginner"; "senior", "lead" → "Advanced"

## 🔧 Advanced Features

### Flexible Column Names
The system recognizes various column name variations:
- **Company**: "company", "organization", "employer", "firm"
- **Position**: "position", "title", "role", "job_title", "job"
- **Tech Stack**: "tech", "technology", "skills", "stack", "programming"
- **Salary**: "salary", "stipend", "pay", "compensation", "wage"

### Multi-Country Support
- **Currency detection**: Automatically formats ₹ (INR), $ (USD), € (EUR)
- **Location parsing**: Detects remote vs on-site positions
- **Regional salary ranges**: Adjusts expectations based on location

## 📊 Integration with Existing Data

Your spreadsheet data is seamlessly combined with:
- **Remotive API**: Live remote job listings
- **Google Summer of Code**: Open source opportunities
- **Gemini AI**: AI-generated suggestions
- **Adzuna API**: Global job search results

## 🎨 Match Scoring

Spreadsheet internships are scored using the same algorithm:
- **Tech Stack Match (40%)**: Overlap with your selected technologies
- **Domain Alignment (30%)**: Relevance to your preferred areas
- **Experience Level (20%)**: Fit with your skill level
- **Location Preference (10%)**: Remote vs on-site matching

## 🚨 Troubleshooting

### Common Issues

**File not loading?**
- Check file format (CSV, XLSX, XLS only)
- Ensure required columns exist (company, position, location)
- Verify file isn't corrupted

**Missing data in results?**
- Check if filters are too restrictive
- Verify tech stack and domain spellings
- Ensure experience level is set correctly

**Low match scores?**
- Add more specific technology keywords
- Include relevant domain information
- Check that experience level matches job requirements

### Error Messages

**"Spreadsheet file not found"**
- File path is incorrect or file doesn't exist
- Try uploading through the web interface

**"Missing recommended columns"**
- Some expected columns are missing
- System will work with available data, but results may be less accurate

## 💡 Best Practices

### Data Quality Tips
1. **Be specific with tech stacks**: Use exact technology names
2. **Include detailed descriptions**: More text = better domain detection
3. **Standardize experience levels**: Use "Beginner", "Intermediate", "Advanced"
4. **Add application URLs**: Include direct links when possible

### Optimization Strategies
1. **Regular updates**: Keep your spreadsheet current
2. **Diverse sources**: Include various types of companies and roles
3. **Local opportunities**: Add region-specific internships
4. **Niche technologies**: Include specialized tech stacks you're interested in

## 🔄 Updating Your Data

### Method 1: Re-upload
1. Edit your CSV/Excel file
2. Upload the updated file through the web interface
3. Run a new search

### Method 2: Replace Template
1. Update `internship_template.csv` directly
2. Restart the application
3. Your changes will be automatically included

## 📈 Scaling Up

For large datasets (1000+ internships):
- **Use CSV format**: Faster loading than Excel
- **Split by categories**: Create separate files for different domains
- **Optimize descriptions**: Keep job descriptions concise (under 500 characters)
- **Batch processing**: Process files in smaller chunks if needed

## 🤝 Contributing Data

Want to help improve the platform?
- **Share anonymized data**: Remove personal/sensitive information
- **Standardize formats**: Follow the template structure
- **Verify accuracy**: Ensure all links and information are current
- **Document sources**: Note where data was collected from

---

## 🎉 You're All Set!

Your InternMatch AI now has enhanced data capabilities. Upload your spreadsheet and discover more internship opportunities tailored to your preferences!

**Need help?** Check the console output for detailed processing information and error messages.