import styled, { createGlobalStyle } from 'styled-components'
import { Link } from 'react-router-dom'

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    background-color: #f8fafc;
    color: #0f172a;
    line-height: 1.5;
  }
`

export const PageContainer = styled.div`
  max-width: 820px;
  margin: 0 auto;
  padding: 24px 20px;
`

export const MainContent = styled.main`
  margin-top: 20px;
`

export const NavBar = styled.nav`
  background-color: #1e293b;
  border-radius: 10px;
  padding: 12px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.12);
`

export const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`

export const NavLink = styled(Link)`
  color: #f1f5f9;
  font-weight: 600;
  text-decoration: none;
  padding: 6px 10px;
  border-radius: 6px;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background-color: #334155;
    color: #ffffff;
  }
`

export const NavUserArea = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`

export const NavUserText = styled.span`
  color: #e2e8f0;
  font-size: 0.95rem;
`

export const SectionTitle = styled.h2`
  color: #0f172a;
  margin: 0 0 16px 0;
  font-size: 1.5rem;
`

export const FormCard = styled.div`
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 24px;
  max-width: 460px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
`

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
`

export const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`

export const FieldLabel = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-weight: 600;
  color: #334155;
  font-size: 0.9rem;
`

export const TextInput = styled.input`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.95rem;
  color: #0f172a;
  background-color: #ffffff;

  &:focus {
    outline: 2px solid #2563eb;
    outline-offset: 1px;
    border-color: #2563eb;
  }
`

export const PrimaryButton = styled.button`
  background-color: #2563eb;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  padding: 9px 16px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  align-self: flex-start;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: #1d4ed8;
  }
`

export const SecondaryButton = styled.button`
  background-color: #334155;
  color: #ffffff;
  border: 1px solid #475569;
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: #475569;
  }
`

export const DangerButton = styled.button`
  background-color: #dc2626;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  padding: 9px 16px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: #b91c1c;
  }
`

export const NotificationBanner = styled.div`
  color: ${({ $isError }) => ($isError ? 'rgb(255, 0, 0)' : '#166534')};
  background-color: ${({ $isError }) => ($isError ? '#fef2f2' : '#f0fdf4')};
  border: 1px solid ${({ $isError }) => ($isError ? '#fecaca' : '#bbf7d0')};
  border-left: 4px solid ${({ $isError }) => ($isError ? 'rgb(255, 0, 0)' : '#16a34a')};
  border-radius: 8px;
  padding: 12px 16px;
  margin-top: 16px;
  font-size: 1rem;
  font-weight: 500;
`

export const BlogList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`

export const BlogListItem = styled.div`
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 14px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    border-color: #94a3b8;
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
  }
`

export const BlogItemLink = styled(Link)`
  color: #0f172a;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    color: #2563eb;
  }
`

export const LikesBadge = styled.span`
  background-color: #eff6ff;
  color: #1d4ed8;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
`

export const BlogDetailCard = styled.div`
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  gap: 12px;
`

export const BlogUrlLink = styled.a`
  color: #2563eb;
  word-break: break-all;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`

export const LikesRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 500;
`

export const CreatorLine = styled.div`
  color: #475569;
  font-size: 0.95rem;
`

export const ActionsRow = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 6px;
`

export const BackLink = styled(Link)`
  display: inline-block;
  margin-bottom: 14px;
  color: #2563eb;
  text-decoration: none;
  font-weight: 500;

  &:hover {
    text-decoration: underline;
  }
`

export const EmptyState = styled.p`
  color: #64748b;
`
