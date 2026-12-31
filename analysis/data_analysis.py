#!/usr/bin/env python3
"""
RepoGlance - Phase 2: Python Data Analysis
Analyzes GitHub repositories using Pandas and generates Matplotlib charts.

Steps:
1. Load dataset (github_repos.csv or github_repos(1).csv)
2. Clean data (handle nulls, drop duplicates, convert types)
3. Calculate analytics & summary statistics
4. Generate 4 Matplotlib visualization charts in dark theme
5. Export report to JSON for frontend usage
"""

import os
import sys
import json
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')  # Headless backend for terminal/server execution
import matplotlib.pyplot as plt


def run_analysis(dataset_path='github_repos.csv', output_dir='charts'):
    os.makedirs(output_dir, exist_ok=True)
    os.makedirs('analysis', exist_ok=True)

    # -------------------------------------------------------------
    # Step 1: Load the CSV file
    # -------------------------------------------------------------
    if not os.path.exists(dataset_path):
        alt_path = 'github_repos(1).csv'
        if os.path.exists(alt_path):
            dataset_path = alt_path
        else:
            raise FileNotFoundError(f"Dataset not found at {dataset_path} or {alt_path}")

    print(f"[1/5] Loading dataset: {dataset_path}")
    df = pd.read_csv(dataset_path)
    initial_count = len(df)
    print(f"      Initial records: {initial_count}")

    # -------------------------------------------------------------
    # Step 2: Clean data & remove duplicates
    # -------------------------------------------------------------
    # Remove duplicate repositories by full name
    df = df.drop_duplicates(subset=['nameWithOwner'])
    print(f"[2/5] Cleaning data: {len(df)} unique records after duplicate check.")

    # Fill missing text fields with sensible defaults
    df['primaryLanguage'] = df['primaryLanguage'].fillna('Not Specified')
    df['description'] = df['description'].fillna('No description provided.')
    df['license'] = df['license'].fillna('None')

    # Convert date columns to datetime objects (UTC)
    df['createdAt'] = pd.to_datetime(df['createdAt'], errors='coerce', utc=True)
    df['pushedAt'] = pd.to_datetime(df['pushedAt'], errors='coerce', utc=True)

    # Ensure numeric columns are strictly numeric and fill missing with 0
    numeric_columns = [
        'stars', 'forks', 'watchers', 'diskUsageKb', 
        'pullRequests', 'issues', 'defaultBranchCommitCount'
    ]
    for col in numeric_columns:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0)

    # Ensure boolean flags are proper booleans
    df['isArchived'] = df['isArchived'].astype(bool)
    df['isFork'] = df['isFork'].astype(bool)

    # -------------------------------------------------------------
    # Step 3: Compute analytics & summary statistics
    # -------------------------------------------------------------
    print("[3/5] Calculating summary metrics...")

    total_repos = len(df)
    avg_stars = float(df['stars'].mean())
    median_stars = float(df['stars'].median())
    total_forks = int(df['forks'].sum())
    avg_forks = float(df['forks'].mean())
    archived_count = int(df['isArchived'].sum())

    # Language breakdown
    lang_counts = df['primaryLanguage'].value_counts()
    top_languages = lang_counts.head(10).to_dict()

    # Top 10 repositories by stars
    top_stars = df.nlargest(10, 'stars')[['nameWithOwner', 'stars', 'primaryLanguage', 'forks']]

    # Top 10 repositories by forks
    top_forks = df.nlargest(10, 'forks')[['nameWithOwner', 'forks', 'primaryLanguage', 'stars']]

    # Size statistics (diskUsageKb)
    size_stats = {
        'mean_kb': round(float(df['diskUsageKb'].mean()), 1),
        'median_kb': round(float(df['diskUsageKb'].median()), 1),
        'min_kb': round(float(df['diskUsageKb'].min()), 1),
        'max_kb': round(float(df['diskUsageKb'].max()), 1),
    }

    # Activity statistics (issues & pull requests)
    activity_stats = {
        'mean_issues': round(float(df['issues'].mean()), 1),
        'median_issues': round(float(df['issues'].median()), 1),
        'mean_pull_requests': round(float(df['pullRequests'].mean()), 1),
        'median_pull_requests': round(float(df['pullRequests'].median()), 1),
        'mean_commits': round(float(df['defaultBranchCommitCount'].mean()), 1),
    }

    # Print summary to console for presentation
    print("\n" + "="*50)
    print("        REPOSITORIES DATASET SUMMARY")
    print("="*50)
    print(f"Total Repositories:    {total_repos}")
    print(f"Average Stars:         {avg_stars:,.1f}")
    print(f"Median Stars:          {median_stars:,.1f}")
    print(f"Total Forks:           {total_forks:,}")
    print(f"Average Forks:         {avg_forks:,.1f}")
    print(f"Archived Repos:        {archived_count}")
    print(f"Top 5 Languages:       {list(top_languages.keys())[:5]}")
    print(f"Avg Disk Usage:        {size_stats['mean_kb']:,.1f} KB")
    print("="*50 + "\n")

    # -------------------------------------------------------------
    # Step 4: Generate Matplotlib Charts
    # -------------------------------------------------------------
    print("[4/5] Generating Matplotlib charts...")

    # Configure dark theme matching RepoGlance design
    plt.style.use('dark_background')
    bg_color = '#0b0f19'
    card_color = '#0f1626'

    # Chart 1: Language Distribution
    fig, ax = plt.subplots(figsize=(10, 6), facecolor=bg_color)
    ax.set_facecolor(card_color)
    top_8_langs = lang_counts.head(8)
    bars = ax.bar(top_8_langs.index, top_8_langs.values, color='#8b5cf6', edgecolor='#a855f7', alpha=0.9)
    ax.set_title('Programming Language Distribution (Top 8)', fontsize=14, fontweight='bold', color='#ffffff', pad=15)
    ax.set_ylabel('Number of Repositories', fontsize=11, color='#94a3b8')
    ax.tick_params(colors='#94a3b8', labelsize=10)
    plt.xticks(rotation=25, ha='right')
    ax.grid(axis='y', linestyle='--', alpha=0.2, color='#ffffff')
    for bar in bars:
        h = bar.get_height()
        ax.annotate(f'{h}',
                    xy=(bar.get_x() + bar.get_width() / 2, h),
                    xytext=(0, 3), textcoords="offset points",
                    ha='center', va='bottom', color='#e2e8f0', fontsize=10, fontweight='bold')
    plt.tight_layout()
    chart1_path = os.path.join(output_dir, 'language_distribution.png')
    plt.savefig(chart1_path, dpi=200, facecolor=bg_color)
    plt.close()
    print(f"      Saved: {chart1_path}")

    # Chart 2: Top Repositories by Stars
    fig, ax = plt.subplots(figsize=(11, 6), facecolor=bg_color)
    ax.set_facecolor(card_color)
    y_pos = np.arange(len(top_stars))
    repo_names = [r.split('/')[-1] for r in top_stars['nameWithOwner']]
    bars = ax.barh(y_pos, top_stars['stars'] / 1000, color='#6366f1', edgecolor='#818cf8', alpha=0.9)
    ax.set_yticks(y_pos)
    ax.set_yticklabels(repo_names)
    ax.invert_yaxis()  # Put top repo on top
    ax.set_xlabel('Stars (in Thousands)', fontsize=11, color='#94a3b8')
    ax.set_title('Top 10 Repositories by Stars', fontsize=14, fontweight='bold', color='#ffffff', pad=15)
    ax.tick_params(colors='#94a3b8', labelsize=10)
    ax.grid(axis='x', linestyle='--', alpha=0.2, color='#ffffff')
    for bar in bars:
        w = bar.get_width()
        ax.annotate(f'{w:,.1f}k',
                    xy=(w, bar.get_y() + bar.get_height() / 2),
                    xytext=(5, 0), textcoords="offset points",
                    ha='left', va='center', color='#e2e8f0', fontsize=9, fontweight='bold')
    plt.tight_layout()
    chart2_path = os.path.join(output_dir, 'top_repos_stars.png')
    plt.savefig(chart2_path, dpi=200, facecolor=bg_color)
    plt.close()
    print(f"      Saved: {chart2_path}")

    # Chart 3: Top Repositories by Forks
    fig, ax = plt.subplots(figsize=(11, 6), facecolor=bg_color)
    ax.set_facecolor(card_color)
    y_pos = np.arange(len(top_forks))
    repo_names = [r.split('/')[-1] for r in top_forks['nameWithOwner']]
    bars = ax.barh(y_pos, top_forks['forks'] / 1000, color='#3b82f6', edgecolor='#60a5fa', alpha=0.9)
    ax.set_yticks(y_pos)
    ax.set_yticklabels(repo_names)
    ax.invert_yaxis()
    ax.set_xlabel('Forks (in Thousands)', fontsize=11, color='#94a3b8')
    ax.set_title('Top 10 Repositories by Forks', fontsize=14, fontweight='bold', color='#ffffff', pad=15)
    ax.tick_params(colors='#94a3b8', labelsize=10)
    ax.grid(axis='x', linestyle='--', alpha=0.2, color='#ffffff')
    for bar in bars:
        w = bar.get_width()
        ax.annotate(f'{w:,.1f}k',
                    xy=(w, bar.get_y() + bar.get_height() / 2),
                    xytext=(5, 0), textcoords="offset points",
                    ha='left', va='center', color='#e2e8f0', fontsize=9, fontweight='bold')
    plt.tight_layout()
    chart3_path = os.path.join(output_dir, 'top_repos_forks.png')
    plt.savefig(chart3_path, dpi=200, facecolor=bg_color)
    plt.close()
    print(f"      Saved: {chart3_path}")

    # Chart 4: Repository Activity (Issues vs Pull Requests)
    active_sample = df.nlargest(10, 'issues')
    fig, ax = plt.subplots(figsize=(11, 6), facecolor=bg_color)
    ax.set_facecolor(card_color)
    x = np.arange(len(active_sample))
    width = 0.35
    labels = [r.split('/')[-1] for r in active_sample['nameWithOwner']]
    ax.bar(x - width/2, active_sample['issues'] / 1000, width, label='Issues (k)', color='#f59e0b', alpha=0.85)
    ax.bar(x + width/2, active_sample['pullRequests'] / 1000, width, label='Pull Requests (k)', color='#10b981', alpha=0.85)
    ax.set_ylabel('Count (in Thousands)', fontsize=11, color='#94a3b8')
    ax.set_title('Repository Activity: Issues vs Pull Requests (Top 10 by Issues)', fontsize=14, fontweight='bold', color='#ffffff', pad=15)
    ax.set_xticks(x)
    ax.set_xticklabels(labels, rotation=25, ha='right', color='#94a3b8')
    ax.legend(facecolor=card_color, edgecolor='#334155', fontsize=10)
    ax.grid(axis='y', linestyle='--', alpha=0.2, color='#ffffff')
    plt.tight_layout()
    chart4_path = os.path.join(output_dir, 'repo_activity.png')
    plt.savefig(chart4_path, dpi=200, facecolor=bg_color)
    plt.close()
    print(f"      Saved: {chart4_path}")

    # -------------------------------------------------------------
    # Step 5: Save JSON report for frontend consumption
    # -------------------------------------------------------------
    report = {
        'summary': {
            'totalRepos': total_repos,
            'avgStars': round(avg_stars, 1),
            'medianStars': round(median_stars, 1),
            'totalForks': total_forks,
            'avgForks': round(avg_forks, 1),
            'archivedRepos': archived_count,
        },
        'topLanguages': top_languages,
        'sizeStats': size_stats,
        'activityStats': activity_stats,
    }

    report_path = 'analysis/dataset_report.json'
    with open(report_path, 'w') as f:
        json.dump(report, f, indent=2)
    print(f"[5/5] Saved summary report to: {report_path}")
    print("\n✓ Data analysis completed successfully!")


if __name__ == '__main__':
    run_analysis()
